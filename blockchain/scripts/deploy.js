const hre = require("hardhat");

async function main() {
  console.log("Deploying TitanTicketing contract...");

  // Get signer
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying from account:", deployer.address);

  // Get contract factory
  const Ticketing = await hre.ethers.getContractFactory("TitanTicketing");
  
  // Deploy contract
  const ticketing = await Ticketing.deploy();
  await ticketing.waitForDeployment();

  const contractAddress = await ticketing.getAddress();
  console.log("TitanTicketing deployed to:", contractAddress);

  // Save contract address to file
  const fs = require("fs");
  const path = require("path");
  
  const outputPath = path.join(__dirname, "../deployment-address.json");
  fs.writeFileSync(outputPath, JSON.stringify({
    contractAddress: contractAddress,
    chainId: 11155111,
    network: "sepolia",
    deploymentTime: new Date().toISOString(),
  }, null, 2));

  console.log("Deployment info saved to deployment-address.json");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
