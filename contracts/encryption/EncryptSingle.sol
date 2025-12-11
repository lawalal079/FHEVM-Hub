// SPDX-License-Identifier: BSD-3-Clause-Clear
pragma solidity ^0.8.24;

import "@fhevm/solidity/lib/FHE.sol";

/**
 * @notice Demonstrates encrypting a single value.
 * @dev The core concept is that inputs are encrypted off-chain and passed as `einput` with a proof.
 */
contract EncryptSingle {
    euint32 private storedValue;

    event ValueChanged(euint32 newValue);

    /**
     * @notice Store a single encrypted value.
     */
    function store(externalEuint32 encryptedValue, bytes calldata proof) public {
        storedValue = FHE.fromExternal(encryptedValue, proof);
        FHE.allowThis(storedValue);
        
        emit ValueChanged(storedValue);
    }

    /**
     * @notice Retrieve the stored value.
     * @dev Caller must use helper to re-encrypt this view.
     */
    function get() public view returns (euint32) {
        return storedValue;
    }
}
