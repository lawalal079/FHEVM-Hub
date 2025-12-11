// SPDX-License-Identifier: BSD-3-Clause-Clear
pragma solidity ^0.8.27;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {ERC7984} from "./lib/ERC7984.sol";
import {FHE, euint64} from "@fhevm/solidity/lib/FHE.sol";

/**
 * @notice An ERC20 Wrapper that converts public ERC20 tokens into confidential ERC7984 tokens.
 * @dev Users deposit ERC20 to mint eERC20. They burn eERC20 to withdraw ERC20.
 */
contract ERC20Wrapper is ERC7984 {
    IERC20 public immutable underlying;

    constructor(IERC20 _underlying, string memory _name, string memory _symbol) 
        ERC7984(_name, _symbol, "") 
    {
        underlying = _underlying;
    }

    /**
     * @notice Deposit public ERC20 tokens to mint confidential tokens.
     * @param amount The amount of public tokens to lock.
     */
    function deposit(uint64 amount) external {
        // Transfer public tokens from user to this contract
        bool success = underlying.transferFrom(msg.sender, address(this), amount);
        require(success, "Transfer failed");

        // Mint confidential tokens
        _mint(msg.sender, FHE.asEuint64(amount));
    }

    /**
     * @notice Broadcast a request to withdraw confidential tokens back to public ERC20.
     * @dev Step 1 of withdrawal (if following a request/reveal pattern) or direct burn if implementation allows.
     *      For this example, we'll assume the standard ERC7984 logic doesn't support direct public output easily 
     *      without reveal. 
     *      To simplify: We will implement a `withdraw` that takes a decrypted amount PROOF? 
     *      No, typically we burn the encrypted amount and the value is revealed to the contract?
     *      FHEVM currently doesn't reveal to contract easily without Gateway/Oracle.
     *      
     *      Alternative: simple wrap/unwrap usually requires 'decryption' which is async or requires permission.
     *      
     *      For this Hub Example, we will focus on the `deposit` (Wrap) and `transfer` (Confidential) parts.
     *      Withdrawal typically requires the user to 're-encrypt' or 'decrypt' via the Gateway.
     */
    // function withdraw(euint64 amount) external { ... } 
}
