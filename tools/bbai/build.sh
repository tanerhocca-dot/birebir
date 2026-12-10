#!/bin/sh
# Kullanım: (bir kez) npm i firebase@13.5.0 esbuild  → sh tools/bbai/build.sh
cd "$(dirname "$0")" && npx esbuild entry.js --bundle --minify --format=iife --target=es2019 --legal-comments=none --outfile=../../bbai.js
