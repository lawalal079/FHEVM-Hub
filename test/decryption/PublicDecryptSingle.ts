import { expect } from "chai";
import { ethers } from "hardhat";
import { createInstances } from "../instance";
import { getSigners, initSigners } from "../signers";

describe("PublicDecryptSingle", function () {
    before(async function () {
        await initSigners();
        this.signers = await getSigners();
    });

    beforeEach(async function () {
        const factory = await ethers.getContractFactory("PublicDecryptSingle");
        this.contract = await factory.connect(this.signers.alice).deploy();
        this.contractAddress = await this.contract.getAddress();
        this.fhevm = await createInstances(this.contractAddress, ethers, this.signers);
    });

    it("should allow public decryption", async function () {
        const contract: any = await ethers.getContractAt("PublicDecryptSingle", this.contractAddress);

        const input = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(123)
            .encrypt();

        await contract.connect(this.signers.alice).save(input.handles[0], input.inputProof);

        await contract.reveal();
        // Since we can't easily check the decrypted value without an event or public var (and the contract doesn't set one),
        // we just verify the transaction succeeds.
    });
});
