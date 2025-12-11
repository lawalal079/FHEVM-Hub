import { expect } from "chai";
import { ethers } from "hardhat";
import { createInstances } from "../instance";
import { getSigners, initSigners } from "../signers";

describe("PublicDecryptMulti", function () {
    before(async function () {
        await initSigners();
        this.signers = await getSigners();
    });

    beforeEach(async function () {
        const factory = await ethers.getContractFactory("PublicDecryptMulti");
        const contract = await factory.deploy();
        await contract.waitForDeployment();
        this.contractAddress = await contract.getAddress();
        this.fhevm = await createInstances(this.contractAddress, ethers, this.signers);
    });

    it("should store three encrypted values", async function () {
        const contract: any = await ethers.getContractAt("PublicDecryptMulti", this.contractAddress);

        const inputA = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(111)
            .encrypt();
        const inputB = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(222)
            .encrypt();
        const inputC = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(333)
            .encrypt();

        const tx = await contract.connect(this.signers.alice).storeValues(
            inputA.handles[0], inputA.inputProof,
            inputB.handles[0], inputB.inputProof,
            inputC.handles[0], inputC.inputProof
        );
        await tx.wait();
    });

    it("should reveal all values for public decryption", async function () {
        const contract: any = await ethers.getContractAt("PublicDecryptMulti", this.contractAddress);

        // Store values first
        const inputA = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(1000)
            .encrypt();
        const inputB = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(2000)
            .encrypt();
        const inputC = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(3000)
            .encrypt();

        await contract.connect(this.signers.alice).storeValues(
            inputA.handles[0], inputA.inputProof,
            inputB.handles[0], inputB.inputProof,
            inputC.handles[0], inputC.inputProof
        );

        // Reveal all values
        const tx = await contract.connect(this.signers.alice).revealAll();
        await tx.wait();

        // Check revealed state
        expect(await contract.revealed()).to.be.true;
    });

    it("should check if value is publicly decryptable", async function () {
        const contract: any = await ethers.getContractAt("PublicDecryptMulti", this.contractAddress);

        // Store and reveal
        const inputA = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(999)
            .encrypt();
        const inputB = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(888)
            .encrypt();
        const inputC = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(777)
            .encrypt();

        await contract.connect(this.signers.alice).storeValues(
            inputA.handles[0], inputA.inputProof,
            inputB.handles[0], inputB.inputProof,
            inputC.handles[0], inputC.inputProof
        );
        await contract.connect(this.signers.alice).revealAll();

        // Value should now be publicly decryptable
        const isDecryptable = await contract.isValueADecryptable();
        expect(isDecryptable).to.be.true;
    });

    it("should return handles after reveal", async function () {
        const contract: any = await ethers.getContractAt("PublicDecryptMulti", this.contractAddress);

        // Store and reveal
        const inputA = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(50)
            .encrypt();
        const inputB = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(60)
            .encrypt();
        const inputC = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(70)
            .encrypt();

        await contract.connect(this.signers.alice).storeValues(
            inputA.handles[0], inputA.inputProof,
            inputB.handles[0], inputB.inputProof,
            inputC.handles[0], inputC.inputProof
        );
        await contract.connect(this.signers.alice).revealAll();

        // Get handles
        const [handleA, handleB, handleC] = await contract.getHandles();
        expect(handleA).to.not.equal(0);
        expect(handleB).to.not.equal(0);
        expect(handleC).to.not.equal(0);
    });
});
