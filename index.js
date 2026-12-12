#! /usr/bin/env node
const fs = require('fs');
const path = require('path');
const { program } = require('commander');
const chalk = require('chalk');
const { decrypt } = require('@theqrl/web3-qrl-accounts');

program
  .option(
    '-d, --datadir <data directory>',
    'path to the node data directory (the folder that holds keystore/)',
  )
  .option('-a, --address <address>', 'address to fetch the hexseed for')
  .option('-p, --password <password>', 'password to decrypt the keystore file');

program.parse(process.argv);

const options = program.opts();

if (!options.datadir) {
  console.log(
    chalk.red(
      'Please specify the node data directory with -d option, e.g. ... -d ~/.qrl/execution',
    ),
  );
}

if (!options.address) {
  console.log(
    chalk.red('Please specify address with -a option, e.g. ... -a Q20...45'),
  );
}

if (options.password === undefined) {
  console.log(chalk.red('Please specify password with -p option'));
}

if (!options.datadir || !options.address || options.password === undefined) {
  process.exit(1);
}

// An address is `Q` followed by 128 hex characters. Its checksum is in the
// case of the hex characters, so files are matched without regard to case.
const normalise = (address) => String(address).replace(/^Q/i, '').toLowerCase();

const findKeystore = (address, datadir) => {
  const wanted = normalise(address);
  if (!/^[0-9a-f]{128}$/.test(wanted)) {
    throw new Error('address must be Q followed by 128 hex characters');
  }
  // The data directory holds the keystore folder; the folder itself works too.
  const nested = path.join(datadir, 'keystore');
  const dir = fs.existsSync(nested) ? nested : datadir;
  for (const name of fs.readdirSync(dir)) {
    const file = path.join(dir, name);
    let keystore;
    try {
      if (!fs.statSync(file).isFile()) continue;
      keystore = JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch (e) {
      continue;
    }
    if (
      keystore &&
      typeof keystore.address === 'string' &&
      normalise(keystore.address) === wanted
    ) {
      return keystore;
    }
  }
  throw new Error(`no keystore file for ${address} in ${dir}`);
};

const main = async () => {
  const keystore = findKeystore(options.address, options.datadir);
  const account = await decrypt(keystore, options.password);
  console.log(chalk.green(`Address: ${chalk.white(account.address)}`));
  console.log(chalk.green(`Hexseed: ${chalk.white(account.seed)}`));
};

main().catch((e) => {
  console.log(chalk.red('Error: ', e.message));
  process.exit(1);
});
