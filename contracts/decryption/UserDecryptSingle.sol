// SPDX-License-Identifier: BSD-3-Clause-Clear
pragma solidity ^0.8.24;

import "@fhevm/solidity/lib/FHE.sol";

/**
 * @notice Demonstrates User Decryption (Re-encryption).
 * @dev The user can read their own encrypted data by providing a signed permission token.
 */
contract UserDecryptSingle {
    mapping(address => euint32) private balances;
    euint32 private secureValue;

    // A getter is not strictly needed for re-encryption if we just return the euint32 handle,
    // but we provide a view function to access the handle.
    function getBalance(address user) public view returns (euint32) {
        return balances[user];
    }

    function save(externalEuint32 encryptedValue, bytes calldata proof) public {
        secureValue = FHE.fromExternal(encryptedValue, proof);
        FHE.allowThis(secureValue);
    }

    function deposit(externalEuint32 amount, bytes calldata proof) public returns (euint32) {
        euint32 value = FHE.fromExternal(amount, proof);
        FHE.allowThis(value);
        FHE.allow(value, msg.sender); 
        
        ebool isLess = FHE.lt(secureValue, FHE.asEuint32(42));
        // If secureValue < 42, we return secureValue (re-encrypted for user). Else 0.
        // We use select to choose the handle. 
        // Note: FHE.select returns a new handle. We need to allow the user to access it.
        euint32 result = FHE.select(isLess, secureValue, FHE.asEuint32(0));
        
        FHE.allow(result, msg.sender);
        return result;
    }
}
