import { fhevm } from "hardhat";

export const createInstances = async (contractAddress: string, ethers: any, signers: any) => {
    const createInstance = async (signer: any) => {
        return {
            createEncryptedInput: (contract: string, user: string) => {
                return fhevm.createEncryptedInput(contract, user);
            },
        };
    };

    const instances: any = {};
    for (const signerName of Object.keys(signers)) {
        instances[signerName] = await createInstance(signers[signerName]);
    }
    return instances;
};
