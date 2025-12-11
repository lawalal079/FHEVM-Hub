// SPDX-License-Identifier: BSD-3-Clause-Clear
pragma solidity ^0.8.24;

import {FHE, ebool, euint64, euint128} from "@fhevm/solidity/lib/FHE.sol";
import {OwnableUpgradeable} from "@openzeppelin/contracts-upgradeable/access/OwnableUpgradeable.sol";
import {ReentrancyGuardTransient} from "@openzeppelin/contracts/utils/ReentrancyGuardTransient.sol";
import {IERC7984} from "../erc20/lib/interfaces/IERC7984.sol";
import {FHESafeMath} from "../erc20/lib/utils/FHESafeMath.sol";

/**
 * @notice Confidential Vesting Wallet.
 * @dev Holds ERC7984 tokens and releases them according to a linear schedule.
 */
contract VestingWalletConfidential is OwnableUpgradeable, ReentrancyGuardTransient {
    struct VestingWalletStorage {
        mapping(address token => euint128) _tokenReleased;
        uint64 _start;
        uint64 _duration;
    }

    // Storage slot location
    bytes32 private constant VESTING_WALLET_STORAGE_LOCATION =
        0x78ce9ee9eb65fa0cf5bf10e861c3a95cb7c3c713c96ab1e5323a21e846796800;

    event VestingWalletConfidentialTokenReleased(address indexed token, euint64 amount);

    function initialize(address beneficiary, uint64 startTimestamp, uint64 durationSeconds) public initializer {
        __Ownable_init(beneficiary);
        VestingWalletStorage storage $ = _getVestingWalletStorage();
        $._start = startTimestamp;
        $._duration = durationSeconds;
    }

    function start() public view virtual returns (uint64) {
        return _getVestingWalletStorage()._start;
    }

    function duration() public view virtual returns (uint64) {
        return _getVestingWalletStorage()._duration;
    }

    function end() public view virtual returns (uint64) {
        return start() + duration();
    }

    function released(address token) public view virtual returns (euint128) {
        return _getVestingWalletStorage()._tokenReleased[token];
    }

    function releasable(address token) public virtual returns (euint64) {
        euint128 vestedAmount_ = vestedAmount(token, uint48(block.timestamp));
        euint128 releasedAmount = released(token);
        ebool success = FHE.ge(vestedAmount_, releasedAmount);
        return FHE.select(success, FHE.asEuint64(FHE.sub(vestedAmount_, releasedAmount)), FHE.asEuint64(0));
    }

    function release(address token) public virtual nonReentrant {
        euint64 amount = releasable(token);
        FHE.allowTransient(amount, token);
        euint64 amountSent = IERC7984(token).confidentialTransfer(owner(), amount);

        euint128 newReleasedAmount = FHE.add(released(token), amountSent);
        FHE.allow(newReleasedAmount, owner());
        FHE.allowThis(newReleasedAmount);
        _getVestingWalletStorage()._tokenReleased[token] = newReleasedAmount;
        emit VestingWalletConfidentialTokenReleased(token, amountSent);
    }

    function vestedAmount(address token, uint48 timestamp) public virtual returns (euint128) {
        return _vestingSchedule(FHE.add(released(token), IERC7984(token).confidentialBalanceOf(address(this))), timestamp);
    }

    function _vestingSchedule(euint128 totalAllocation, uint48 timestamp) internal virtual returns (euint128) {
        if (timestamp < start()) {
            return euint128.wrap(0);
        } else if (timestamp >= end()) {
            return totalAllocation;
        } else {
            return FHE.div(FHE.mul(totalAllocation, (timestamp - start())), duration());
        }
    }

    function _getVestingWalletStorage() private pure returns (VestingWalletStorage storage $) {
        assembly ("memory-safe") {
            $.slot := VESTING_WALLET_STORAGE_LOCATION
        }
    }
}
