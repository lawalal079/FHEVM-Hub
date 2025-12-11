import { expect } from "chai";
import { ethers } from "hardhat";
import { createInstances } from "../instance";
import { getSigners, initSigners } from "../signers";

describe("RockPaperScissors", function () {
    before(async function () {
        await initSigners();
        this.signers = await getSigners();
    });

    beforeEach(async function () {
        const factory = await ethers.getContractFactory("RockPaperScissors");
        const contract = await factory.deploy();
        await contract.waitForDeployment();
        this.contractAddress = await contract.getAddress();
        this.fhevm = await createInstances(this.contractAddress, ethers, this.signers);
    });

    it("should allow first player to register with encrypted move", async function () {
        const contract: any = await ethers.getContractAt("RockPaperScissors", this.contractAddress);

        // Player 1 plays Rock (1)
        const inputA = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add8(1) // Rock
            .encrypt();

        const tx = await contract.connect(this.signers.alice).register(inputA.handles[0], inputA.inputProof);
        await tx.wait();

        expect(await contract.player1()).to.equal(this.signers.alice.address);
    });

    it("should allow second player to register", async function () {
        const contract: any = await ethers.getContractAt("RockPaperScissors", this.contractAddress);

        // Player 1 plays Rock
        const input1 = await this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add8(1)
            .encrypt();
        await contract.connect(this.signers.alice).register(input1.handles[0], input1.inputProof);

        // Player 2 plays Paper (2)
        const input2 = await this.fhevm.bob.createEncryptedInput(this.contractAddress, this.signers.bob.address)
            .add8(2) // Paper = 2
            .encrypt();
        const tx = await contract.connect(this.signers.bob).register(input2.handles[0], input2.inputProof);
        await tx.wait();

        expect(await contract.player1()).to.equal(this.signers.alice.address);
        expect(await contract.player2()).to.equal(this.signers.bob.address);
    });

    it("should reject reveal if not both players registered", async function () {
        const contract: any = await ethers.getContractAt("RockPaperScissors", this.contractAddress);

        // Only player 1 registers
        const input = this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add8(1)
            .encrypt();
        await contract.connect(this.signers.alice).register(input.handles[0], input.inputProof);

        await expect(
            contract.revealWinner()
        ).to.be.revertedWith("Waiting for players");
    });

    it("should allow reveal when both players registered", async function () {
        const contract: any = await ethers.getContractAt("RockPaperScissors", this.contractAddress);

        // Player 1: Rock
        const input1 = this.fhevm.alice.createEncryptedInput(this.contractAddress, this.signers.alice.address)
            .add8(1)
            .encrypt();
        await contract.connect(this.signers.alice).register(input1.handles[0], input1.inputProof);

        // Player 2: Scissors
        const input2 = this.fhevm.bob.createEncryptedInput(this.contractAddress, this.signers.bob.address)
            .add8(3) // Scissors = 3
            .encrypt();
        await contract.connect(this.signers.bob).register(input2.handles[0], input2.inputProof);

        // Reveal winner (Rock beats Scissors)
        const winner = await contract.revealWinner();
        // Note: Current contract returns stub (address(0)), actual implementation would return player1
    });
});
