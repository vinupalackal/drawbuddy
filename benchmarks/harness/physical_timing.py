"""Offline import for calibrated external presentation recordings."""
import argparse
from datetime import datetime, timezone
import hashlib
import json
import math
from pathlib import Path
import shutil

from device_inventory import roles

ROOT=Path(__file__).resolve().parents[1]
SCHEMA="drawbuddy-physical-presentation-v1"


def interval(actuation, ink, extra_ms):
    if (len(actuation)!=2 or len(ink)!=2
            or any(type(v) not in (int,float) or not math.isfinite(v) for v in [*actuation,*ink,extra_ms])
            or not 0<=actuation[0]<actuation[1] or not 0<=ink[0]<ink[1]
            or ink[1]<actuation[0] or extra_ms<0):
        raise ValueError("Invalid physical latency brackets")
    low=max(0.,ink[0]-actuation[1]-extra_ms)
    high=ink[1]-actuation[0]+extra_ms
    return {"lowerMs":math.floor(low*100)/100,"upperMs":math.ceil(high*100)/100}


def analyze(record):
    required={"schema","role","browser","browserVersion","candidate","release","camera","resolution",
              "nominalFps","verifiedTimebase","timebaseEvidence","displayHz","input","position","lighting",
              "actuationDefinition","inkDefinition","extraUncertaintyMs","uncertaintyBasis","samples"}
    if record.keys()!=required or record["schema"]!=SCHEMA:
        raise ValueError("Wrong annotation schema")
    approved=roles()
    if (record["role"] not in approved or record["browser"] not in approved[record["role"]][1]
            or record["candidate"] not in ("A","B1") or record["input"] not in ("mouse","trackpad","touch","stylus")):
        raise ValueError("Unapproved pairing or input")
    if record["verifiedTimebase"] is not True:
        return {"status":"BLOCKED_TIMEBASE","measurements":[]}
    text=required-{"resolution","nominalFps","displayHz","verifiedTimebase","extraUncertaintyMs","samples"}
    if any(not isinstance(record[key],str) or not record[key].strip() for key in text):
        raise ValueError("Required annotation metadata is missing")
    if (not isinstance(record["resolution"],list) or len(record["resolution"]) != 2
            or any(type(v) is not int or v<=0 for v in record["resolution"]) or any(
            type(record[key]) not in (int,float) or not math.isfinite(record[key]) or record[key]<=0
            for key in ("nominalFps","displayHz"))):
        raise ValueError("Invalid camera resolution or frame/refresh rate")
    out=[]
    for index,sample in enumerate(record["samples"],1):
        try:
            if sample.get("invalidReason"):
                out.append({"index":index,"status":"INVALID","reason":sample["invalidReason"]})
                continue
            frames=sample["frames"]
            if (len(frames)!=4 or any(type(frame) is not int or frame<0 for frame in frames)
                    or not (frames[1]==frames[0]+1 and frames[3]==frames[2]+1 and frames[3]>=frames[1])):
                raise ValueError("Each boundary requires adjacent verified frames")
            bounds=interval(sample["actuationMs"],sample["inkMs"],record["extraUncertaintyMs"])
            out.append({"index":index,"status":"OBSERVED","frames":frames,**bounds})
        except (KeyError,TypeError,ValueError) as error:
            out.append({"index":index,"status":"INVALID","reason":str(error)})
    return {"status":"REVIEW_REQUIRED" if any(s["status"]=="OBSERVED" for s in out) else "BLOCKED_NO_VALID_SAMPLE",
            "measurements":out,"scope":"calibration only; independent video review required"}


def hash_file(path):
    h=hashlib.sha256()
    with path.open("rb") as f:
        for data in iter(lambda:f.read(1024*1024),b""):
            h.update(data)
    return h.hexdigest()


def import_record(annotation,video,destination):
    record=json.loads(annotation.read_text())
    result=analyze(record)
    if video.suffix.lower() not in (".mov",".mp4") or video.stat().st_size==0:
        raise ValueError("Provide the nonempty original MOV or MP4")
    hashes={"video":hash_file(video),"annotation":hash_file(annotation)}
    stamp=datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%S%fZ")
    folder=destination/(record["role"]+"-"+stamp)
    folder.mkdir(parents=True)
    shutil.copyfile(annotation,folder/"annotation.json")
    video_name="original"+video.suffix.lower()
    shutil.copyfile(video,folder/video_name)
    if hash_file(folder/video_name)!=hashes["video"] or hash_file(folder/"annotation.json")!=hashes["annotation"]:
        raise ValueError("Recording changed during import")
    (folder/"review.json").write_text(json.dumps({**result,"sourceHashes":hashes,"video":video_name},indent=2)+"\n")
    return folder


def main(argv):
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("annotation",type=Path)
    parser.add_argument("video",type=Path)
    args=parser.parse_args(argv)
    try:
        print(import_record(args.annotation,args.video,ROOT/"results/physical-presentation"))
    except (OSError,ValueError,TypeError,KeyError) as error:
        parser.error(str(error))
