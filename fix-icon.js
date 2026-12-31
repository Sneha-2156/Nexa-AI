const fs = require('fs');
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
delete pkg.build.icon;
if (pkg.build.directories) {
    delete pkg.build.directories.buildResources;
}
if (pkg.build.win) {
    delete pkg.build.win.icon;
}
if (pkg.build.mac) {
    delete pkg.build.mac.icon;
}
if (pkg.build.linux) {
    delete pkg.build.linux.icon;
}
if (pkg.build.nsis) {
    delete pkg.build.nsis.installerIcon;
    delete pkg.build.nsis.uninstallerIcon;
    delete pkg.build.nsis.installerHeaderIcon;
}
fs.writeFileSync('package.json', JSON.stringify(pkg, null, 2));
