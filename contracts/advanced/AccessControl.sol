// SPDX-License-Identifier: BSD-3-Clause-Clear
pragma solidity ^0.8.24;

import "@fhevm/solidity/lib/FHE.sol";

/**
 * @notice Demonstrates FHE Access Control patterns.
 */
contract AccessControl {
    euint32 private secureData;
    address public owner;

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    function set(externalEuint32 value, bytes calldata proof) public {
        secureData = FHE.fromExternal(value, proof);
        FHE.allowThis(secureData);
        FHE.allow(secureData, owner);
    }

    /**
     * @notice Grant temporary access to a user.
     * @dev Uses FHE.allowTransient for one-time access (e.g. within a transaction).
     */
    function shareTransient(address user) public onlyOwner returns (euint32) {
        FHE.allowTransient(secureData, user);
        return secureData;
    }

    /**
     * @notice Grant permanent access to a user.
     */
    function sharePermanent(address user) public onlyOwner {
        FHE.allow(secureData, user);
    }
}
