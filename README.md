# hexseed-from-address

Decrypts the hexseed of an ML-DSA-87 QRL address from the node's keystore (wallet) file

## Requirements

- NodeJS 22.12 or newer / NPM

## Install

- `npm i -g @theqrl/hexseed-from-address`

## Usage

- `hexseed-from-address -p <password> -a <address> -d <path to node data directory>`

Where:

`<password>` is the password used to encrypt the keystore file
`<address>` is the target address: `Q` followed by 128 hex characters
`<path>` is the location of the go-qrl data directory, the folder that holds `keystore/`. The default is `~/.qrl/execution` on Linux and `~/Library/QRL/Execution` on macOS; the `keystore` folder itself also works

The hexseed is printed as `0x` followed by 102 hex characters (51 bytes), the form `@theqrl/web3` takes in `web3.qrl.accounts.seedToAccount`.
