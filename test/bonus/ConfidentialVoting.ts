import { expect } from "chai";
import { ethers } from "hardhat";
import { createInstances } from "../instance";
import { getSigners, initSigners } from "../signers";

describe("ConfidentialVoting", function () {
    before(async function () {
        await initSigners();
        this.signers = await getSigners();
    });

    beforeEach(async function () {
        const factory = await ethers.getContractFactory("ConfidentialVoting");
        const contract = await factory.deploy();
        await contract.waitForDeployment();
        this.contractAddress = await contract.getAddress();
        this.fhevm = await createInstances(this.contractAddress, ethers, this.signers);
    });

    it("should accept encrypted votes", async function () {
        const contract: any = await ethers.getContractAt("ConfidentialVoting", this.contractAddress);

        // Create encrypted vote (1 for Yes)
        const input = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add8(1)
            .encrypt();

        const tx = await contract.connect(this.signers.alice).vote(input.handles[0], input.inputProof);
        await tx.wait();

        expect(await contract.hasVoted(this.signers.alice.address)).to.be.true;
    });

    it("should reject double voting", async function () {
        const contract: any = await ethers.getContractAt("ConfidentialVoting", this.contractAddress);

        // Alice votes
        const input1 = this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(1)
            .encrypt();
        await contract.connect(this.signers.alice).vote(input1.handles[0], input1.inputProof);

        // Alice tries to vote again
        const input2 = this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(1)
            .encrypt();

        await expect(
            contract.connect(this.signers.alice).vote(input2.handles[0], input2.inputProof)
        ).to.be.revertedWith("Already voted");
    });

    it("should allow admin to end voting", async function () {
        const contract: any = await ethers.getContractAt("ConfidentialVoting", this.contractAddress);

        const tx = await contract.connect(this.signers.alice).endVoting();
        await tx.wait();

        expect(await contract.votingEnded()).to.be.true;
    });

    it("should reject votes after voting ends", async function () {
        const contract: any = await ethers.getContractAt("ConfidentialVoting", this.contractAddress);

        // End voting
        await contract.connect(this.signers.alice).endVoting();

        // Try to vote
        const input = this.fhevm.bob.createEncryptedInput(this.contractAddress, this.signers.bob.address)
            .add32(1)
            .encrypt();

        await expect(
            contract.connect(this.signers.bob).vote(input.handles[0], input.inputProof)
        ).to.be.revertedWith("Voting ended");
    });

    it("should reveal results after voting ends", async function () {
        const contract: any = await ethers.getContractAt("ConfidentialVoting", this.contractAddress);

        // Cast a vote
        const input = this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(1)
            .encrypt();
        await contract.connect(this.signers.alice).vote(input.handles[0], input.inputProof);

        // End voting
        await contract.connect(this.signers.alice).endVoting();

        // Reveal results (marks for public decryption)
        const tx = await contract.connect(this.signers.alice).revealResult();
        await tx.wait();
    });
});
