rm -rf dist

for file in js/scripts/common.js js/scripts/content.js js/scripts/popup.js js/scripts/service_worker.js; do
    echo "Minifying $file" 
    npx terser "$file" -o "dist/$file" \
  --compress \
  --mangle reserved=['el','dataBind']
done

# Copy everything except the js folder into dist/
rsync -av --exclude 'js/scripts' --exclude 'dis.sh' --exclude 'dist.zip' --exclude '.vscode' --exclude '.git' --exclude 'dist' ./ dist/

# Zip the dist folder
zip -r dist.zip dist/