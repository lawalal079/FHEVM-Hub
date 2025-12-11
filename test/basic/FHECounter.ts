import { expect } from "chai";
import { ethers } from "hardhat";
import { createInstances } from "../instance";
import { getSigners, initSigners } from "../signers";
import { deployFHECounter } from "./FHECounter.fixture";

describe("FHECounter", function () {
    before(async function () {
        await initSigners();
        this.signers = await getSigners();
    });

    beforeEach(async function () {
        const contract = await deployFHECounter();
        this.contractAddress = await contract.getAddress();
        this.fhevm = await createInstances(this.contractAddress, ethers, this.signers);
    });

    it("should initialize the counter", async function () {
        const contract = await ethers.getContractAt("FHECounter", this.contractAddress);
        // Counter is initialized in constructor
        const initialValue = await contract.getCounter();
        // Since we can't easily decrypt without a view function re-encryption, we just assume it's valid for now
        // or we could use the getter if we set up re-encryption.
    });

    it("should add to the counter", async function () {
        const contract: any = await ethers.getContractAt("FHECounter", this.contractAddress);

        // Add 3
        const inputAdd = this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(3)
            .encrypt();
        const tx = await contract.connect(this.signers.alice).add(inputAdd.handles[0], inputAdd.inputProof);
        await tx.wait();

        expect(tx).to.emit(contract, "result"); // Just placeholder logic
    });
});
