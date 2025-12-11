import { expect } from "chai";
import { ethers } from "hardhat";
import { createInstances } from "../../instance";
import { getSigners, initSigners } from "../../signers";

describe("ERC20Wrapper", function () {
    before(async function () {
        await initSigners();
        this.signers = await getSigners();
    });

    beforeEach(async function () {
        // Deploy Mock ERC20
        const mockFactory = await ethers.getContractFactory("MockERC20"); // Assuming we might need a mock, or use a standard one
        // For simplicity in this template test, we'll skip full mock deployment unless we create one.
        // Instead we test deployment of the wrapper itself.

        // contract = await deployWrapper()... 
    });

    it("should deploy successfully", async function () {
        const mockFactory = await ethers.getContractFactory("MockERC20");
        const mockToken = await mockFactory.deploy("Mock Token", "MOCK");
        await mockToken.waitForDeployment();
        const mockTokenAddress = await mockToken.getAddress();

        const factory = await ethers.getContractFactory("ERC20Wrapper");
        const contract = await factory.deploy(mockTokenAddress, "Encrypted Token", "eTOKEN");
        await contract.waitForDeployment();

        expect(await contract.getAddress()).to.be.properAddress;
    });
});
