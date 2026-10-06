const { execSync, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const adbPaths = [
  process.env.ANDROID_HOME && path.join(process.env.ANDROID_HOME, 'platform-tools', 'adb.exe'),
  process.env.ANDROID_SDK_ROOT && path.join(process.env.ANDROID_SDK_ROOT, 'platform-tools', 'adb.exe'),
  process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Android', 'Sdk', 'platform-tools', 'adb.exe'),
  'adb',
].filter(Boolean);

function findAdb() {
  for (const candidate of adbPaths) {
    if (candidate === 'adb') continue;
    if (fs.existsSync(candidate)) return candidate;
  }

  try {
    execSync('adb version', { stdio: 'ignore' });
    return 'adb';
  } catch {
    return null;
  }
}

function runAdb(adb, args) {
  return spawnSync(adb, args, { encoding: 'utf8' });
}

function listDevices(adb) {
  runAdb(adb, ['start-server']);
  const devices = runAdb(adb, ['devices']);
  return String(devices.stdout || '')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('List of devices') && line.endsWith('device'));
}

function main() {
  const adb = findAdb();
  if (!adb) {
    console.log('adb bulunamadi — sorun degil, LAN IP kullanilacak (192.168.121.113).');
    process.exit(0);
  }

  const lines = listDevices(adb);
  if (!lines.length) {
    console.log('Emulator adb ile gorunmuyor — sorun degil, LAN IP kullanilacak.');
    console.log('');
    console.log('Yapmaniz gerekenler:');
    console.log('  1. Android emulatoru acin (Expo: npx expo start --android)');
    console.log('  2. Backend acik olsun: cd smartmesh-backend && npm start');
    console.log('  3. Expo yeniden baslatin: npx expo start --lan -c');
    console.log('');
    console.log('Opsiyonel: emulator acikken tekrar deneyin -> npm run android:reverse');
    process.exit(0);
  }

  runAdb(adb, ['reverse', 'tcp:3000', 'tcp:3000']);
  console.log('adb reverse tcp:3000 tcp:3000 ayarlandi.');
  const list = runAdb(adb, ['reverse', '--list']);
  if (list.stdout) {
    console.log(String(list.stdout).trim());
  }
  console.log('127.0.0.1 icin .env: EXPO_PUBLIC_API_URL=http://127.0.0.1:3000/api');
}

main();
