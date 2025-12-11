// SPDX-License-Identifier: BSD-3-Clause-Clear
pragma solidity ^0.8.24;

import "@fhevm/solidity/lib/FHE.sol";

/**
 * @notice Demonstrates Public Decryption.
 * @dev WARNING: This Reveals the value to the ENTIRE WORLD.
 */
contract PublicDecryptSingle {
    euint32 private secureValue;
    uint32 public publicValue;

    function save(externalEuint32 encryptedValue, bytes calldata proof) public {
        secureValue = FHE.fromExternal(encryptedValue, proof);
        FHE.allowThis(secureValue);
    }

    /**
     * @notice Decrypts the value and saves it to a public variable.
     */
    function reveal() public returns (euint32) {
        FHE.makePubliclyDecryptable(secureValue);
        return secureValue;
    }
}
