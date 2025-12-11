import { expect } from "chai";
import { ethers } from "hardhat";
import { createInstances } from "../instance";
import { getSigners, initSigners } from "../signers";

describe("Equality", function () {
    before(async function () {
        await initSigners();
        this.signers = await getSigners();
    });

    beforeEach(async function () {
        const factory = await ethers.getContractFactory("Equality");
        const contract = await factory.deploy();
        await contract.waitForDeployment();
        this.contractAddress = await contract.getAddress();
        this.fhevm = await createInstances(this.contractAddress, ethers, this.signers);
    });

    it("should check equality of two encrypted values (equal case)", async function () {
        const contract: any = await ethers.getContractAt("Equality", this.contractAddress);

        // Both values are 42
        const inputA = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(42)
            .encrypt();
        const inputB = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(42)
            .encrypt();

        const tx = await contract.connect(this.signers.alice).checkEqual(
            inputA.handles[0], inputA.inputProof,
            inputB.handles[0], inputB.inputProof
        );
        await tx.wait();
        // Result is ebool (encrypted bool), would need decryption to verify = true
    });

    it("should check equality of two encrypted values (not equal case)", async function () {
        const contract: any = await ethers.getContractAt("Equality", this.contractAddress);

        const inputA = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(100)
            .encrypt();
        const inputB = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(200)
            .encrypt();

        const tx = await contract.connect(this.signers.alice).checkEqual(
            inputA.handles[0], inputA.inputProof,
            inputB.handles[0], inputB.inputProof
        );
        await tx.wait();
    });

    it("should check greater than comparison", async function () {
        const contract: any = await ethers.getContractAt("Equality", this.contractAddress);

        const inputA = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(50)
            .encrypt();
        const inputB = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(25)
            .encrypt();

        const tx = await contract.connect(this.signers.alice).checkGt(
            inputA.handles[0], inputA.inputProof,
            inputB.handles[0], inputB.inputProof
        );
        await tx.wait();
        // Result is ebool, 50 > 25 = true (encrypted)
    });
});
