import { expect } from "chai";
import { ethers } from "hardhat";
import { createInstances } from "../../instance";
import { getSigners, initSigners } from "../../signers";

describe("VestingWalletConfidential", function () {
    before(async function () {
        await initSigners();
        this.signers = await getSigners();
    });

    it("should deploy and initialize successfully", async function () {
        const factory = await ethers.getContractFactory("VestingWalletConfidential");
        const contract = await factory.deploy();
        await contract.waitForDeployment();

        const beneficiary = this.signers.bob.address;
        const start = Math.floor(Date.now() / 1000);
        const duration = 3600;

        await contract.initialize(beneficiary, start, duration);

        expect(await contract.owner()).to.equal(beneficiary);
    });
});
