const projectId = "YOUR_WALLETCONNECT_PROJECT_ID";
const PRESALE_ADDRESS = "0xYourPolygonPresaleContract";
const PRESALE_ABI = [
  "function buyTokens() payable",
  "function tokensSold() view returns (uint256)",
  "function totalTokens() view returns (uint256)",
  "function pricePerToken() view returns (uint256)"
];
const web3Modal = new window.Web3Modal.createWeb3Modal({
  ethersConfig: window.Web3Modal.defaultConfig({
    metadata: {
      name: "MyToken Presale",
      description: "Presale DApp on Polygon",
      url: "https://yourdomain.com",
      icons: []
    }
  }),
  chains: [{ chainId: 137, name: "Polygon", currency: "MATIC", rpcUrl: "https://polygon-rpc.com" }],
  projectId
});
let provider;
let signer;
document.getElementById("connectBtn").onclick = async () => {
  await web3Modal.open();
  provider = new ethers.BrowserProvider(web3Modal.getWalletProvider());
  signer = await provider.getSigner();
  const address = await signer.getAddress();
  document.getElementById("address").innerText = address.slice(0, 6) + "..." + address.slice(-4);
};
document.getElementById("buyBtn").onclick = async () => {
  if (!signer) { alert("Connect wallet first"); return; }
  const maticAmount = document.getElementById("ethAmount").value;
  if (!maticAmount) return;
  const contract = new ethers.Contract(PRESALE_ADDRESS, PRESALE_ABI, signer);
  try {
    const tx = await contract.buyTokens({ value: ethers.parseEther(maticAmount) });
    alert("Transaction sent! Hash: " + tx.hash);
    await tx.wait();
    alert("Purchase successful!");
  } catch (err) { console.error(err); alert("Transaction failed: " + err.message); }
};
const presaleEnd = new Date("2026-02-15T00:00:00Z").getTime();
function updateCountdown() {
  const now = new Date().getTime();
  const diff = presaleEnd - now;
  if (diff <= 0) { document.getElementById("countdown").innerText = "Presale ended!"; clearInterval(countdownInterval); return; }
  const hours = Math.floor(diff / (1000*60*60));
  const minutes = Math.floor((diff % (1000*60*60))/(1000*60));
  const seconds = Math.floor((diff % (1000*60))/1000);
  document.getElementById("countdown").innerText = `${hours.toString().padStart(2,"0")}:${minutes.toString().padStart(2,"0")}:${seconds.toString().padStart(2,"0")}`;
}
const countdownInterval = setInterval(updateCountdown, 1000);
updateCountdown();
async function updateProgress() {
  if (!provider) return;
  const contract = new ethers.Contract(PRESALE_ADDRESS, PRESALE_ABI, provider);
  try {
    const sold = await contract.tokensSold();
    const total = await contract.totalTokens();
    const percent = (sold/total)*100;
    document.getElementById("progressBar").style.width = percent + "%";
    document.getElementById("soldText").innerText = `${sold} / ${total} MYT`;
  } catch(err){console.error(err);}
}
setInterval(updateProgress, 15000);
updateProgress();
const ethInput = document.getElementById("ethAmount");
const tokenOutput = document.getElementById("tokenAmount");
const TOKEN_PRICE_MATIC = 0.01;
ethInput.addEventListener("input", () => {
  const maticAmount = parseFloat(ethInput.value);
  if (!maticAmount || maticAmount <= 0) { tokenOutput.innerText = "You will get: 0 MYT"; return; }
  const tokens = maticAmount / TOKEN_PRICE_MATIC;
  tokenOutput.innerText = `You will get: ${tokens.toLocaleString(undefined,{maximumFractionDigits:2})} MYT`;
});