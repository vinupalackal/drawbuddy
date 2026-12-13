# Draw Buddy interaction diagrams

Edit the Mermaid blocks directly in this Markdown file. The
[user guide](user-guide.md) covers the same workflows in steps.

## Home and activities

~~~mermaid
flowchart LR
  Home["Home"] --> Draw["Free Drawing Studio"]
  Home --> Library["Learn, Color, Trace or Content Library"]
  Home --> Paper["Paper Companion"]
  Home --> Projects["My Projects or Backup and Recovery"]
  Home --> Settings["Settings"]
  Draw --> Studio["Local Studio project"]
  Library --> Select["Select an authored activity"]
  Select --> Practice["Start practice"]
  Practice --> Studio
  Paper --> Worksheet["Download printable worksheet"]
  Projects --> Studio
  Studio --> Save["Autosave and Saved status"]
~~~

## Open, recover and transfer a project

~~~mermaid
flowchart TD
  List["My Projects"] --> Open["Open local record"]
  Open --> Head{"Head valid?"}
  Head -->|Yes| Owner{"Writer lease available?"}
  Owner -->|Yes| Edit["Edit and autosave"]
  Owner -->|No| Read["Read-only current revision"]
  Head -->|No, valid predecessor| Recover["Read-only predecessor and recovery explanation"]
  Head -->|No readable revision| Error["Show project error"]
  Edit --> Image["Export PNG or JPEG"]
  Edit --> Backup["Export editable backup"]
  Recover --> Backup
  List --> Import["Import backup"]
  Import --> Validate{"Valid editable file?"}
  Validate -->|Yes| Copy["Create a separate restored project"]
  Validate -->|No| Reject["Reject and preserve existing projects"]
~~~

## Touch navigation and drawing

~~~mermaid
flowchart TD
  Start["One contact on the drawing surface"] --> Ink["Begin unfinished ink"]
  Ink --> End["Release and commit a stroke"]
  Ink --> Second["Second contact arrives"]
  Second --> Cancel["Cancel unfinished ink"]
  Cancel --> Move["Transform the viewport"]
  Move --> Release["Wait for all contacts to lift"]
  Release --> Next["Next stroke uses the new inverse transform"]
~~~

The diagram describes the interaction contract. The
[scenario matrix](../../openspec/changes/draw-buddy-native-acceptance-automation/scenarios.md)
records the verification scope. Standalone operator-assisted iOS pan
remains blocked.
