import { expect } from "chai";
import { ethers } from "hardhat";
import { createInstances } from "../instance";
import { getSigners, initSigners } from "../signers";

describe("BlindAuction", function () {
    before(async function () {
        await initSigners();
        this.signers = await getSigners();
    });

    beforeEach(async function () {
        const factory = await ethers.getContractFactory("BlindAuction");
        const contract = await factory.deploy();
        await contract.waitForDeployment();
        this.contractAddress = await contract.getAddress();
        this.fhevm = await createInstances(this.contractAddress, ethers, this.signers);
    });

    it("should accept encrypted bids", async function () {
        const contract: any = await ethers.getContractAt("BlindAuction", this.contractAddress);

        // Alice bids 100
        const inputAlice = this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(100)
            .encrypt();

        const tx = await contract.connect(this.signers.alice).bid(
            inputAlice.handles[0], inputAlice.inputProof
        );
        await tx.wait();
    });

    it("should accept multiple bids from different users", async function () {
        const contract: any = await ethers.getContractAt("BlindAuction", this.contractAddress);

        // Alice bids 100
        const inputAlice = this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(100)
            .encrypt();
        await contract.connect(this.signers.alice).bid(inputAlice.handles[0], inputAlice.inputProof);

        // Bob bids 200
        const inputBob = this.fhevm.bob.createEncryptedInput(this.contractAddress, this.signers.bob.address)
            .add32(200)
            .encrypt();
        await contract.connect(this.signers.bob).bid(inputBob.handles[0], inputBob.inputProof);
    });

    it("should allow owner to stop the auction", async function () {
        const contract: any = await ethers.getContractAt("BlindAuction", this.contractAddress);

        const tx = await contract.connect(this.signers.alice).stop();
        await tx.wait();

        expect(await contract.ended()).to.be.true;
    });

    it("should reject bids after auction ends", async function () {
        const contract: any = await ethers.getContractAt("BlindAuction", this.contractAddress);

        // End the auction
        await contract.connect(this.signers.alice).stop();

        // Try to bid after ending
        const input = this.fhevm.bob.createEncryptedInput(this.contractAddress, this.signers.bob.address)
            .add32(500)
            .encrypt();

        await expect(
            contract.connect(this.signers.bob).bid(input.handles[0], input.inputProof)
        ).to.be.revertedWith("Auction ended");
    });

    it("should reveal highest bid after auction ends", async function () {
        const contract: any = await ethers.getContractAt("BlindAuction", this.contractAddress);

        // Place a bid
        const input = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(999)
            .encrypt();
        await contract.connect(this.signers.alice).bid(input.handles[0], input.inputProof);

        // End auction
        await contract.connect(this.signers.alice).stop();

        // Reveal (marks for public decryption)
        const tx = await contract.connect(this.signers.alice).revealHighestBid();
        await tx.wait();
    });
});
