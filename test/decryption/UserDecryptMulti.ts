import { expect } from "chai";
import { ethers } from "hardhat";
import { createInstances } from "../instance";
import { getSigners, initSigners } from "../signers";

describe("UserDecryptMulti", function () {
    before(async function () {
        await initSigners();
        this.signers = await getSigners();
    });

    beforeEach(async function () {
        const factory = await ethers.getContractFactory("UserDecryptMulti");
        const contract = await factory.deploy();
        await contract.waitForDeployment();
        this.contractAddress = await contract.getAddress();
        this.fhevm = await createInstances(this.contractAddress, ethers, this.signers);
    });

    it("should store two encrypted values for a user", async function () {
        const contract: any = await ethers.getContractAt("UserDecryptMulti", this.contractAddress);

        const inputA = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(100)
            .encrypt();
        const inputB = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(200)
            .encrypt();

        const tx = await contract.connect(this.signers.alice).store(
            inputA.handles[0], inputA.inputProof,
            inputB.handles[0], inputB.inputProof
        );
        await tx.wait();
    });

    it("should retrieve user's encrypted values", async function () {
        const contract: any = await ethers.getContractAt("UserDecryptMulti", this.contractAddress);

        // Store values first
        const inputA = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(500)
            .encrypt();
        const inputB = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(600)
            .encrypt();

        await contract.connect(this.signers.alice).store(
            inputA.handles[0], inputA.inputProof,
            inputB.handles[0], inputB.inputProof
        );

        // Get the handles back
        const [handleA, handleB] = await contract.connect(this.signers.alice).getMyValues();

        expect(handleA).to.not.equal(0);
        expect(handleB).to.not.equal(0);
    });

    it("should share values transiently with another address", async function () {
        const contract: any = await ethers.getContractAt("UserDecryptMulti", this.contractAddress);

        // Alice stores values
        const inputA = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(777)
            .encrypt();
        const inputB = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(888)
            .encrypt();

        await contract.connect(this.signers.alice).store(
            inputA.handles[0], inputA.inputProof,
            inputB.handles[0], inputB.inputProof
        );

        // Alice shares with Bob transiently
        const tx = await contract.connect(this.signers.alice).shareTransient(this.signers.bob.address);
        await tx.wait();
    });
});
