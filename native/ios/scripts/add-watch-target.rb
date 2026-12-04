# Adds the Apple Watch app (BrightboardWatch) to the Xcode project and embeds it in the iPhone app.
# Runs on the Codemagic Mac before the build (the xcodeproj gem ships with CocoaPods there). Safe to run twice.
require 'xcodeproj'
Dir.chdir(File.join(__dir__, '..', 'App'))
proj = Xcodeproj::Project.open('App.xcodeproj')
if proj.targets.any? { |t| t.name == 'BrightboardWatch' }
  puts 'Watch target already present'
  exit 0
end
app = proj.targets.find { |t| t.name == 'App' }
app_settings = app.build_configurations.first.build_settings
watch = proj.new_target(:application, 'BrightboardWatch', :watchos, '10.0')

group = proj.main_group.new_group('BrightboardWatch', 'BrightboardWatch')
swift = Dir['BrightboardWatch/*.swift'].sort.map { |f| group.new_reference(File.basename(f)) }
watch.add_file_references(swift)
watch.add_resources([group.new_reference('Assets.xcassets')])

watch.build_configurations.each do |c|
  s = c.build_settings
  s['PRODUCT_BUNDLE_IDENTIFIER'] = 'com.getbrightboard.app.watchkitapp'
  s['PRODUCT_NAME'] = '$(TARGET_NAME)'
  s['GENERATE_INFOPLIST_FILE'] = 'YES'
  s['INFOPLIST_KEY_CFBundleDisplayName'] = 'Brightboard'
  s['INFOPLIST_KEY_WKCompanionAppBundleIdentifier'] = 'com.getbrightboard.app'
  s['INFOPLIST_KEY_UISupportedInterfaceOrientations'] = 'UIInterfaceOrientationPortrait UIInterfaceOrientationPortraitUpsideDown'
  s['SDKROOT'] = 'watchos'
  s['WATCHOS_DEPLOYMENT_TARGET'] = '10.0'
  s['TARGETED_DEVICE_FAMILY'] = '4'
  s['SWIFT_VERSION'] = '5.0'
  s['ASSETCATALOG_COMPILER_APPICON_NAME'] = 'AppIcon'
  s['MARKETING_VERSION'] = app_settings['MARKETING_VERSION'] || '1.0.2'
  s['CURRENT_PROJECT_VERSION'] = app_settings['CURRENT_PROJECT_VERSION'] || '1'
  s['SKIP_INSTALL'] = 'YES'
  s['ENABLE_PREVIEWS'] = 'NO'
  s['DEVELOPMENT_TEAM'] = app_settings['DEVELOPMENT_TEAM'] if app_settings['DEVELOPMENT_TEAM']
end

embed = app.new_copy_files_build_phase('Embed Watch Content')
embed.dst_subfolder_spec = '16'
embed.dst_path = '$(CONTENTS_FOLDER_PATH)/Watch'
bf = embed.add_file_reference(watch.product_reference, true)
bf.settings = { 'ATTRIBUTES' => ['RemoveHeadersOnCopy'] }
app.add_dependency(watch)

proj.save
puts 'Added Apple Watch app to the project'
