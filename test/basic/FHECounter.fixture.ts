import { ethers } from "hardhat";
import { FHECounter } from "../../typechain-types"; // Assuming TypeChain generates this

export async function deployFHECounter(): Promise<FHECounter> {
    const signers = await ethers.getSigners();
    const contractFactory = await ethers.getContractFactory("FHECounter");
    const contract = await contractFactory.deploy();
    await contract.waitForDeployment();
    return contract as FHECounter;
}
