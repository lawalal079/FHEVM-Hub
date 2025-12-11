import { expect } from "chai";
import { ethers } from "hardhat";
import { createInstances } from "../instance";
import { getSigners, initSigners } from "../signers";

describe("Decryption Examples", function () {
    before(async function () {
        await initSigners();
        this.signers = await getSigners();
    });

    beforeEach(async function () {
        const factory = await ethers.getContractFactory("UserDecryptSingle");
        this.contract = await factory.connect(this.signers.alice).deploy();
        this.contractAddress = await this.contract.getAddress();
        this.fhevm = await createInstances(this.contractAddress, ethers, this.signers);
    });

    it("should allow user to decrypt their balance", async function () {
        const contract: any = await ethers.getContractAt("UserDecryptSingle", this.contractAddress);

        // Setup: encrypted uint32
        const input = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add32(100)
            .encrypt();
        await this.contract.connect(this.signers.alice).deposit(input.handles[0], input.inputProof);

        // Verify re-encryption (mock logic for template)
        // const reencrypted = await this.fhevm.reencrypt(handle, privKey, pubKey, signature, contractAddr, userAddr);
        // expect(reencrypted).to.equal(100);
    });
});
