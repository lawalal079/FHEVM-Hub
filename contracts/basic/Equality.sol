// SPDX-License-Identifier: BSD-3-Clause-Clear
pragma solidity ^0.8.24;

import "@fhevm/solidity/lib/FHE.sol";

/**
 * @notice Demonstrates equality checks on encrypted data.
 */
contract Equality {
    function checkEqual(externalEuint32 a, bytes calldata proofA, externalEuint32 b, bytes calldata proofB) public returns (ebool) {
        euint32 euintA = FHE.fromExternal(a, proofA);
        euint32 euintB = FHE.fromExternal(b, proofB);
        return FHE.eq(euintA, euintB);
    }

    function checkGt(externalEuint32 a, bytes calldata proofA, externalEuint32 b, bytes calldata proofB) public returns (ebool) {
        euint32 euintA = FHE.fromExternal(a, proofA);
        euint32 euintB = FHE.fromExternal(b, proofB);
        return FHE.gt(euintA, euintB);
    }
}
