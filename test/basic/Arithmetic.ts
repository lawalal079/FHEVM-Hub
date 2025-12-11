import { expect } from "chai";
import { ethers } from "hardhat";
import { createInstances } from "../instance";
import { getSigners, initSigners } from "../signers";

describe("Arithmetic", function () {
    before(async function () {
        await initSigners();
        this.signers = await getSigners();
    });

    beforeEach(async function () {
        const factory = await ethers.getContractFactory("Arithmetic");
        const contract = await factory.deploy();
        await contract.waitForDeployment();
        this.contractAddress = await contract.getAddress();
        this.fhevm = await createInstances(this.contractAddress, ethers, this.signers);
    });

    it("should add two encrypted values", async function () {
        const contract: any = await ethers.getContractAt("Arithmetic", this.contractAddress);

        // Create encrypted inputs for 5 and 3
        const inputA = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(5)
            .encrypt();
        const inputB = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(3)
            .encrypt();

        // Call add function
        const tx = await contract.connect(this.signers.alice).add(
            inputA.handles[0], inputA.inputProof,
            inputB.handles[0], inputB.inputProof
        );
        await tx.wait();

        // Note: Result is encrypted, would need re-encryption to verify value = 8
    });

    it("should subtract two encrypted values", async function () {
        const contract: any = await ethers.getContractAt("Arithmetic", this.contractAddress);

        const inputA = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(10)
            .encrypt();
        const inputB = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(4)
            .encrypt();

        const tx = await contract.connect(this.signers.alice).sub(
            inputA.handles[0], inputA.inputProof,
            inputB.handles[0], inputB.inputProof
        );
        await tx.wait();
    });

    it("should multiply two encrypted values", async function () {
        const contract: any = await ethers.getContractAt("Arithmetic", this.contractAddress);

        const inputA = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(7)
            .encrypt();
        const inputB = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(6)
            .encrypt();

        const tx = await contract.connect(this.signers.alice).mul(
            inputA.handles[0], inputA.inputProof,
            inputB.handles[0], inputB.inputProof
        );
        await tx.wait();
    });
});
