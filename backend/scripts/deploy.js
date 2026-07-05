const hre = require("hardhat");

async function main() {
  const Ticketing = await hre.ethers.getContractFactory("Ticketing");
  const ticketing = await Ticketing.deploy();

  await ticketing.waitForDeployment();

  console.log(`Ticketing deployed to: ${await ticketing.getAddress()}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});