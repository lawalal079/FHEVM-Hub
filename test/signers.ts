import { ethers } from "hardhat";
import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";

export interface Signers {
    deployer: HardhatEthersSigner;
    alice: HardhatEthersSigner;
    bob: HardhatEthersSigner;
    carol: HardhatEthersSigner;
    dave: HardhatEthersSigner;
}

let signers: Signers;

export const initSigners = async (): Promise<void> => {
    const eSigners = await ethers.getSigners();
    signers = {
        deployer: eSigners[0],
        alice: eSigners[1],
        bob: eSigners[2],
        carol: eSigners[3],
        dave: eSigners[4],
    };
};

export const getSigners = async (): Promise<Signers> => {
    return signers;
};
