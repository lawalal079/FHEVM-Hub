// SPDX-License-Identifier: BSD-3-Clause-Clear
pragma solidity ^0.8.24;

import "@fhevm/solidity/lib/FHE.sol";

contract FHECounter {
    euint32 private counter;

    constructor() {
        counter = FHE.asEuint32(0);
        FHE.allowThis(counter);
    }

    function add(externalEuint32 value, bytes calldata proof) public {
        euint32 encryptedValue = FHE.fromExternal(value, proof);
        counter = FHE.add(counter, encryptedValue);
        FHE.allowThis(counter);
    }

    function sub(externalEuint32 value, bytes calldata proof) public {
        euint32 encryptedValue = FHE.fromExternal(value, proof);
        counter = FHE.sub(counter, encryptedValue);
        FHE.allowThis(counter);
    }

    function getCounter() public view returns (euint32) {
        return counter;
    }
}
