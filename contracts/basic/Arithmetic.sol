// SPDX-License-Identifier: BSD-3-Clause-Clear
pragma solidity ^0.8.24;

import "@fhevm/solidity/lib/FHE.sol";

/**
 * @notice Demonstrates basic arithmetic operations.
 */
contract Arithmetic {

    function add(externalEuint32 a, bytes calldata proofA, externalEuint32 b, bytes calldata proofB) public returns (euint32) {
        euint32 euintA = FHE.fromExternal(a, proofA);
        euint32 euintB = FHE.fromExternal(b, proofB);
        return FHE.add(euintA, euintB);
    }

    function sub(externalEuint32 a, bytes calldata proofA, externalEuint32 b, bytes calldata proofB) public returns (euint32) {
        euint32 euintA = FHE.fromExternal(a, proofA);
        euint32 euintB = FHE.fromExternal(b, proofB);
        return FHE.sub(euintA, euintB);
    }

    function mul(externalEuint32 a, bytes calldata proofA, externalEuint32 b, bytes calldata proofB) public returns (euint32) {
        euint32 euintA = FHE.fromExternal(a, proofA);
        euint32 euintB = FHE.fromExternal(b, proofB);
        return FHE.mul(euintA, euintB);
    }
}
