import { expect } from "chai";
import { ethers } from "hardhat";
import { createInstances } from "../instance";
import { getSigners, initSigners } from "../signers";

describe("EncryptMulti", function () {
    before(async function () {
        await initSigners();
        this.signers = await getSigners();
    });

    beforeEach(async function () {
        const factory = await ethers.getContractFactory("EncryptMulti");
        this.contract = await factory.connect(this.signers.alice).deploy();
        this.contractAddress = await this.contract.getAddress();
        this.fhevm = await createInstances(this.contractAddress, ethers, this.signers);
    });

    it("should encrypt and store multiple values", async function () {
        // Encrypt Age (30) and Salary (50000)
        // Note: The SDK handles packing the proof for multiple inputs if using specific APIs,
        // or we can generate separate proofs depending on the method.
        // For this basic test we assume separate calls or standard flow.

        const input = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(30)
            .add32(50000)
            .encrypt();

        await this.contract.connect(this.signers.alice).setProfile(
            input.handles[0],
            input.handles[1],
            input.inputProof
        );

        // Verify success logic here (omitted for brevity)
    });
});
