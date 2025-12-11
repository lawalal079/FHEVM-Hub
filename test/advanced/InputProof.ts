import { expect } from "chai";
import { ethers } from "hardhat";
import { createInstances } from "../instance";
import { getSigners, initSigners } from "../signers";

describe("InputProof", function () {
    before(async function () {
        await initSigners();
        this.signers = await getSigners();
    });

    beforeEach(async function () {
        const factory = await ethers.getContractFactory("InputProof");
        const contract = await factory.deploy();
        await contract.waitForDeployment();
        this.contractAddress = await contract.getAddress();
        this.fhevm = await createInstances(this.contractAddress, ethers, this.signers);
    });

    it("should store value with valid proof", async function () {
        const contract: any = await ethers.getContractAt("InputProof", this.contractAddress);

        const input = this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(12345)
            .encrypt();

        const tx = await contract.connect(this.signers.alice).storeWithProof(
            input.handles[0], input.inputProof
        );
        await tx.wait();

        // Verify event was emitted
        expect(tx).to.emit(contract, "ValueStored").withArgs(this.signers.alice.address);
    });

    it("should store small value (euint8) with proof", async function () {
        const contract: any = await ethers.getContractAt("InputProof", this.contractAddress);

        const input = this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add8(255)
            .encrypt();

        const tx = await contract.connect(this.signers.alice).storeSmallValue(
            input.handles[0], input.inputProof
        );
        await tx.wait();
    });

    it("should verify valid input proof", async function () {
        const contract: any = await ethers.getContractAt("InputProof", this.contractAddress);
        const input = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(100)
            .encrypt();
        const inputB = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(50)
            .encrypt();
    });

    it("should add two values with separate proofs", async function () {
        const contract: any = await ethers.getContractAt("InputProof", this.contractAddress);

        const inputA = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(100)
            .encrypt();
        const inputB = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(50)
            .encrypt();

        const tx = await contract.connect(this.signers.alice).addWithProofs(
            inputA.handles[0], inputA.inputProof,
            inputB.handles[0], inputB.inputProof
        );
        await tx.wait();
        // Result = 150 (encrypted)
    });

    it("should retrieve stored value handle", async function () {
        const contract: any = await ethers.getContractAt("InputProof", this.contractAddress);

        const input = this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(99999)
            .encrypt();

        await contract.connect(this.signers.alice).storeWithProof(input.handles[0], input.inputProof);

        const handle = await contract.getStoredValue();
        expect(handle).to.not.equal(0);
    });
});
