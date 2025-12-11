import { expect } from "chai";
import { ethers } from "hardhat";
import { createInstances } from "../instance";
import { getSigners, initSigners } from "../signers";

describe("AccessControl", function () {
    before(async function () {
        await initSigners();
        this.signers = await getSigners();
    });

    beforeEach(async function () {
        const factory = await ethers.getContractFactory("AccessControl");
        const contract = await factory.deploy();
        await contract.waitForDeployment();
        this.contractAddress = await contract.getAddress();
        this.fhevm = await createInstances(this.contractAddress, ethers, this.signers);
    });

    it("should allow owner to set encrypted data", async function () {
        const contract: any = await ethers.getContractAt("AccessControl", this.contractAddress);

        const input = this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(42)
            .encrypt();

        const tx = await contract.connect(this.signers.alice).set(input.handles[0], input.inputProof);
        await tx.wait();
    });

    it("should share data permanently with another user", async function () {
        const contract: any = await ethers.getContractAt("AccessControl", this.contractAddress);

        // Set data first
        const input = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(100)
            .encrypt();
        await contract.connect(this.signers.alice).set(input.handles[0], input.inputProof);

        // Share with Bob permanently
        const tx = await contract.connect(this.signers.alice).sharePermanent(this.signers.bob.address);
        await tx.wait();
    });

    it("should share data transiently with another user", async function () {
        const contract: any = await ethers.getContractAt("AccessControl", this.contractAddress);

        // Set data first
        const input = this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(200)
            .encrypt();
        await contract.connect(this.signers.alice).set(input.handles[0], input.inputProof);

        // Share with Bob transiently (only valid for this transaction)
        const tx = await contract.connect(this.signers.alice).shareTransient(this.signers.bob.address);
        await tx.wait();
    });

    it("should reject non-owner from sharing", async function () {
        const contract: any = await ethers.getContractAt("AccessControl", this.contractAddress);

        // Set data as owner
        const input = this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(300)
            .encrypt();
        await contract.connect(this.signers.alice).set(input.handles[0], input.inputProof);

        // Bob tries to share (should fail)
        await expect(
            contract.connect(this.signers.bob).sharePermanent(this.signers.bob.address)
        ).to.be.revertedWith("Not owner");
    });
});
