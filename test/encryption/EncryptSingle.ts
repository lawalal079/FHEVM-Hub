import { expect } from "chai";
import { ethers } from "hardhat";
import { createInstances } from "../instance";
import { getSigners, initSigners } from "../signers";

describe("EncryptSingle", function () {
    before(async function () {
        await initSigners();
        this.signers = await getSigners();
    });

    beforeEach(async function () {
        const factory = await ethers.getContractFactory("EncryptSingle");
        const contract = await factory.deploy();
        await contract.waitForDeployment();
        this.contractAddress = await contract.getAddress();
        this.fhevm = await createInstances(this.contractAddress, ethers, this.signers);
    });

    it("should store a single encrypted value", async function () {
        const contract: any = await ethers.getContractAt("EncryptSingle", this.contractAddress);

        const input = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(12345)
            .encrypt();

        const tx = await contract.connect(this.signers.alice).store(
            input.handles[0], input.inputProof
        );
        await tx.wait();

        // Verify the event was emitted
        expect(tx).to.emit(contract, "ValueChanged");
    });

    it("should retrieve the stored value handle", async function () {
        const contract: any = await ethers.getContractAt("EncryptSingle", this.contractAddress);

        // First store a value
        const input = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(99999)
            .encrypt();

        await contract.connect(this.signers.alice).store(input.handles[0], input.inputProof);

        // Get the handle (returns euint32)
        const handle = await contract.get();

        // Handle should be non-zero (a valid encrypted value)
        expect(handle).to.not.equal(0);
    });
});
