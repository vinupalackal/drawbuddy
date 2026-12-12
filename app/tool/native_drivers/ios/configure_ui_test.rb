require 'xcodeproj'
require 'fileutils'

project_path, identity = ARGV
abort 'Unsafe acceptance identity' unless /\Aapp\.drawbuddy\.acceptance\.r[a-f0-9]{12}\z/.match?(identity)
project = Xcodeproj::Project.open(project_path)
host = project.targets.find { |target| target.name == 'Runner' } or abort 'Missing Runner target'
abort 'Host identity was not isolated' unless host.build_configurations.all? { |config|
  config.build_settings['PRODUCT_BUNDLE_IDENTIFIER'] == identity
}
name = 'NativeAcceptanceUITests'
test = project.new_target(:ui_test_bundle, name, :ios, '15.0')
test.add_dependency(host)
test.build_configurations.each do |config|
  config.build_settings.merge!(
    'PRODUCT_BUNDLE_IDENTIFIER' => "#{identity}.uitests",
    'GENERATE_INFOPLIST_FILE' => 'YES',
    'TEST_TARGET_NAME' => host.name,
    'PRODUCT_NAME' => name,
    'SKIP_INSTALL' => 'YES',
    'SWIFT_VERSION' => '5.0'
  )
end
path = File.join(File.dirname(project_path), "#{name}.swift")
source_path = File.join(__dir__, "#{name}.swift")
source = File.read(source_path).sub(
  'try XCTUnwrap(ProcessInfo.processInfo.environment["DRAW_BUDDY_NATIVE_TEST_ID"])',
  '"' + identity + '"'
)
File.write(path, source)
group = project.main_group.new_group(name)
test.source_build_phase.add_file_reference(group.new_file(File.basename(path)))
project.save
scheme_path = File.join(project_path, 'xcshareddata/xcschemes/Runner.xcscheme')
scheme = Xcodeproj::XCScheme.new(scheme_path)
scheme.add_test_target(test)
scheme.save!
