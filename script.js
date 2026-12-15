document.addEventListener("DOMContentLoaded", () => {
const TOKEN_ADDRESS = "0x54BF9EcF6b09E86DE19688E636a0368cc8844020";
const CURVE_ADDRESS = "0x16c8fecc95df7763cea648a40aa94e503e26b2d8";
const BURN_ADDRESS = "0x000000000000000000000000000000000000dEaD";
const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";
const RPC_ENDPOINTS = [
"robinhood.com",
"goldrushdata.com"
];
let currentLang = localStorage.getItem("tp_lang") || "es";
const notifAnchor = document.getElementById("notification-area");
function showToast(message) {
if (!notifAnchor) return;
const toast = document.createElement("div");
toast.className = "floating-notif-toast";
toast.textContent = message;
notifAnchor.appendChild(toast);
setTimeout(() => {
toast.style.opacity = "0";
toast.style.transition = "opacity 0.35s ease";
setTimeout(() => toast.remove(), 350);
}, 4500);
}
function copyTextSafe(textToCopy, successMsg) {
if (navigator.clipboard && window.isSecureContext) {
navigator.clipboard.writeText(textToCopy).then(() => showToast(successMsg));
} else {
const tempInput = document.createElement("input");
tempInput.value = textToCopy;
document.body.appendChild(tempInput);
tempInput.select();
document.execCommand("copy");
document.body.removeChild(tempInput);
showToast(successMsg);
}
}
document.querySelectorAll("[data-copy]").forEach((btn) => {
btn.addEventListener("click", () => {
const val = btn.getAttribute("data-copy");
const msg = currentLang === "es"
? "📋 Copiado completo al portapapeles: " + val
: "📋 Copied in full to clipboard: " + val;
copyTextSafe(val, msg);
});
});
document.querySelectorAll("[data-construction]").forEach((el) => {
el.addEventListener("click", () => {
const sectionName = el.getAttribute("data-construction") || "";
const msg = currentLang === "es"
? "🚧 " + sectionName + " — En Construcción: Esta sección se habilitará próximamente. Sigue las novedades oficiales en La Clínica (@LinguaMemeCoin)."
: "🚧 " + sectionName + " — Under Construction: This section will open soon. Follow official updates at The Clinic (@LinguaMemeCoin).";
showToast(msg);
});
});
const btnFarcasterSoon = document.getElementById("btn-farcaster-soon");
if (btnFarcasterSoon) {
btnFarcasterSoon.addEventListener("click", () => {
const msg = currentLang === "es"
? "⚗️ El Boticario (Farcaster): Próximamente. Se anunciará primero en esta web oficial; desconfía de cuentas externas."
: "⚗️ The Apothecary (Farcaster): Coming soon. It will be announced here first; distrust external accounts.";
showToast(msg);
});
}
function bindAccordionCards(rootElement) {
rootElement.querySelectorAll(".accordion-card").forEach((card) => {
const header = card.querySelector(".accordion-header");
const body = card.querySelector(".accordion-body");
if (!header || !body) return;
header.addEventListener("click", () => {
const isOpen = card.classList.contains("open");
if (isOpen) {
card.classList.remove("open");
body.style.maxHeight = null;
} else {
card.classList.add("open");
body.style.maxHeight = body.scrollHeight + "px";
}
});
});
}
bindAccordionCards(document);
const btnRunAudit = document.getElementById("btn-run-audit");
async function callRobinhoodRpc(toAddress, dataHex) {
const payload = {
jsonrpc: "2.0",
id: 1,
method: "eth_call",
params: [{ to: toAddress, data: dataHex }, "latest"]
};
for (const rpcUrl of RPC_ENDPOINTS) {
try {
const res = await fetch(rpcUrl, {
method: "POST",
headers: { "Content-Type": "application/json" },
body: JSON.stringify(payload)
});
const json = await res.json();
if (json && json.result && json.result !== "0x") {
return { result: json.result, endpoint: rpcUrl };
}
} catch (err) {
continue;
}
}
throw new Error("RPC unavailable");
}
function formatBigInt18(hexValue) {
const raw = BigInt(hexValue);
const whole = raw / 1000000000000000000n;
const frac = (raw % 1000000000000000000n).toString().padStart(18, "0").slice(0, 2);
return whole.toLocaleString("en-US") + "." + frac + " $THND";
}
if (btnRunAudit) {
btnRunAudit.addEventListener("click", async () => {
const statusEl = document.getElementById("audit-network-status");
const ownerEl = document.getElementById("audit-owner-val");
const supplyEl = document.getElementById("audit-supply-val");
const burnedEl = document.getElementById("audit-burned-val");
if (statusEl) {
statusEl.textContent = currentLang === "es"
? "⏳ Consultando nodo oficial de Robinhood Chain (4663)..."
: "⏳ Querying official Robinhood Chain node (4663)...";
}
try {
const paddedDead = "000000000000000000000000000000000000000000000000000000000000dead";
const [ownerRes, supplyRes, burnRes] = await Promise.all([
callRobinhoodRpc(TOKEN_ADDRESS, "0x8da5cb5b"),
callRobinhoodRpc(TOKEN_ADDRESS, "0x18160ddd"),
callRobinhoodRpc(TOKEN_ADDRESS, "0x70a08231" + paddedDead)
]);
const ownerHex = "0x" + ownerRes.result.slice(-40);
const isRenounced = ownerHex.toLowerCase() === ZERO_ADDRESS.toLowerCase();
if (statusEl) {
statusEl.textContent = currentLang === "es"
? "✅ Conectado en vivo — Robinhood Chain (ID: 4663)"
: "✅ Connected Live — Robinhood Chain (ID: 4663)";
}
if (ownerEl) {
ownerEl.textContent = isRenounced
? ZERO_ADDRESS + (currentLang === "es" ? " (Renunciado Verificado)" : " (Verified Renounced)")
: ownerHex;
}
if (supplyEl) {
supplyEl.textContent = formatBigInt18(supplyRes.result);
}
if (burnedEl) {
burnedEl.textContent = formatBigInt18(burnRes.result);
}
showToast(currentLang === "es"
? "✅ Auditoría en vivo de $THND completada directo desde la blockchain."
: "✅ Live $THND audit completed directly from the blockchain.");
} catch (e) {
if (statusEl) {
statusEl.textContent = currentLang === "es"
? "⚠️ Nodo público ocupado. Verifica directamente en blockscout.com"
: "⚠️ Public node busy. Verify directly on blockscout.com";
}
}
});
} 
const BLOCK_TITLES = {
1: { es: "BLOQUE 1: CONTRATOS INTELIGENTES Y REGLAS OCULTAS (01–10)", en: "BLOCK 1: SMART CONTRACTS & HIDDEN RULES (01–10)" },
2: { es: "BLOQUE 2: POOLS DE LIQUIDEZ, PRECIOS Y MANIPULACIÓN DE MERCADO (11–20)", en: "BLOCK 2: LIQUIDITY POOLS, PRICES & MARKET MANIPULATION (11–20)" },
3: { es: "BLOQUE 3: PREVENTAS, WEBS PRIVADAS Y FALSOS LANZAMIENTOS (21–30)", en: "BLOCK 3: PRESALES, PRIVATE WEBSITES & FAKE LAUNCHES (21–30)" },
4: { es: "BLOQUE 4: FIRMAS, PERMISOS Y TRAMPAS DENTRO DE TU BILLETERA (31–40)", en: "BLOCK 4: SIGNATURES, APPROVALS & IN-WALLET TRAPS (31–40)" },
5: { es: "BLOQUE 5: SUPLANTACIÓN, REDES SOCIALES E INTELIGENCIA ARTIFICIAL (41–50)", en: "BLOCK 5: IMPERSONATION, SOCIAL MEDIA & ARTIFICIAL INTELLIGENCE (41–50)" },
6: { es: "BLOQUE 6: EXCHANGES FALSOS, ARBITRAJE Y PLATAFORMAS DE RENDIMIENTO (51–60)", en: "BLOCK 6: FAKE EXCHANGES, ARBITRAGE & YIELD PLATFORMS (51–60)" },
7: { es: "BLOQUE 7: PUENTES ENTRE REDES (BRIDGES), REDES FALSAS Y ERRORES DE ENVÍO (61–70)", en: "BLOCK 7: CROSS-CHAIN BRIDGES, FAKE NETWORKS & SENDING ERRORS (61–70)" },
8: { es: "BLOQUE 8: NFTS, JUEGOS PLAY-TO-EARN Y AIRDROPS ENVENENADOS (71–80)", en: "BLOCK 8: NFTS, PLAY-TO-EARN GAMES & POISONED AIRDROPS (71–80)" },
9: { es: "BLOQUE 9: SEGURIDAD FÍSICA, DISPOSITIVOS, CONTRASEÑAS Y PHISHING DIARIO (81–90)", en: "BLOCK 9: PHYSICAL SECURITY, DEVICES, PASSWORDS & DAILY PHISHING (81–90)" },
10: { es: "BLOQUE 10: PSICOLOGÍA DEL MERCADO, FOMO Y TRAMPAS EMOCIONALES PROPIAS (91–100)", en: "BLOCK 10: MARKET PSYCHOLOGY, FOMO & SELF-INFLICTED EMOTIONAL TRAPS (91–100)" }
};
const ICEBERGS_DATA = [
{ id: 1, block: 1,
t_es: "Iceberg 01 — El Token que Te Deja Comprar pero No Vender (Honeypot)",
s_es: "Un gráfico que sube sin parar con cientos de compras entrando cada minuto.",
q_es: "El contrato tiene una regla oculta que bloquea las ventas de usuarios normales o cobra un 99 % de impuesto al vender, dejando salir solo a las billeteras de los creadores.",
a_es: "Verifica que el código esté abierto en el explorador, revisa si el control fue renunciado y haz siempre una prueba de compra y venta con unos pocos centavos antes de poner más.",
t_en: "Iceberg 01 — The Token That Lets You Buy but Not Sell (Honeypot)",
s_en: "A chart going straight up with hundreds of buy orders coming in every minute.",
q_en: "The contract contains a hidden rule blocking regular users from selling or charging a 99% sell tax, letting only creator wallets cash out.",
a_en: "Verify the source code is open on the explorer, check that ownership is renounced, and always run a penny buy-and-sell test before putting in more."
},
{ id: 2, block: 1,
t_es: "Iceberg 02 — La Lista Negra Selectiva (Blacklist)",
s_es: "Compras un token sin problemas, el precio sube y ves ganancias en tu pantalla.",
q_es: "El creador conserva un botón administrativo para congelar billeteras individuales. Apenas detectan que tienes un saldo considerable, bloquean tu dirección para que no puedas mover tus fichas.",
a_es: "Revisa en el explorador oficial que el dueño del contrato esté renunciado (0x0000000000000000000000000000000000000000) y que el código no incluya funciones de bloqueo de direcciones.",
t_en: "Iceberg 02 — Selective Address Freezing (Blacklist)",
s_en: "You buy a token smoothly, the price climbs, and you see gains on your screen.",
q_en: "The creator keeps an admin switch to freeze individual wallets. As soon as you hold a notable balance, they block your address so you cannot move your tokens.",
a_en: "Verify on the official explorer that the contract owner is renounced (0x0000000000000000000000000000000000000000) and the code has no address-blocking functions."
},
{ id: 3, block: 1,
t_es: "Iceberg 03 — El Contrato Camaleón (Proxy Actualizable)",
s_es: "Un proyecto pasa una revisión inicial sin errores aparentes y gana confianza los primeros días.",
q_es: "Es un contrato divisible (Proxy) que permite a sus dueños reemplazar todas las reglas internas después del lanzamiento para activar impuestos abusivos o frenar retiros.",
a_es: "Comprueba que el contrato sea fijo e inmutable y desconfía cuando un equipo conserva llaves de actualización total sobre un token ya en circulación.",
t_en: "Iceberg 03 — The Chameleon Contract (Upgradeable Proxy)",
s_en: "A project passes an initial check with no apparent flaws and builds trust during its first days.",
q_en: "It is a split Proxy contract allowing owners to swap out all internal logic after launch to activate abusive taxes or halt withdrawals.",
a_en: "Confirm the contract is fixed and immutable, and distrust any team holding full upgrade keys over a live circulating token."
},
{ id: 4, block: 1,
t_es: "Iceberg 04 — La Fábrica Oculta de Monedas (Mint Infinito)",
s_es: "Un token anuncia un suministro máximo de 1,000 millones de monedas en su página web.",
q_es: "Dentro del código sigue activa una función para imprimir millones de monedas nuevas de la nada y venderlas en el mercado encima de quienes compraron.",
a_es: "Confirma en el código verificado del explorador que no exista función activa de emisión nueva (mint) y que el suministro total sea estrictamente fijo.",
t_en: "Iceberg 04 — The Hidden Coin Factory (Infinite Mint)",
s_en: "A token advertises a maximum supply of 1 billion coins on its website.",
q_en: "Inside the smart contract, an active mint function allows printing millions of new coins out of thin air and dumping them onto buyers.",
a_en: "Confirm in the verified explorer code that no active mint function exists and total supply is strictly fixed."
},
{ id: 5, block: 1,
t_es: "Iceberg 05 — El Cambio de Impuesto en Plena Salida",
s_es: "Durante los primeros diez minutos el token cobra 0 % de comisión, atrayendo compradores rápidos.",
q_es: "El creador conserva un permiso para subir la comisión de venta al 80 % o 90 % de un segundo a otro cuando hay suficiente dinero en el fondo.",
a_es: "Opera solo en contratos con propiedad renunciada o con límites máximos de comisión fijos en el código que nadie pueda alterar manualmente.",
t_en: "Iceberg 05 — Mid-Launch Sell Tax Hike",
s_en: "During the first ten minutes the token charges 0% fee, attracting fast buyers.",
q_en: "The creator retains permission to crank the sell tax up to 80% or 90% in one second once enough money sits in the pool.",
a_en: "Trade only contracts with renounced ownership or hardcoded maximum fee caps that nobody can manually change."
},
{ id: 6, block: 1,
t_es: "Iceberg 06 — La Migración Forzada con Excusa de 'Actualización'",
s_es: "El equipo anuncia que 'por mejoras técnicas' debes conectar tu billetera en una web nueva para cambiar tus tokens viejos por una versión 2.",
q_es: "Una maniobra para que firmes un permiso que vacía tus monedas estables o para reactivar la emisión infinita de tokens en un contrato nuevo sin renunciar.",
a_es: "Desconfía de migraciones repentinas; en un proyecto serio y bien hecho desde el inicio, un token estándar no necesita migrarse ni cambiar de contrato.",
t_en: "Iceberg 06 — Forced Migration Under the Excuse of an 'Upgrade'",
s_en: "The team announces that 'for technical upgrades' you must connect your wallet to a new site to swap old tokens for v2.",
q_en: "A maneuver to make you sign an approval draining your stablecoins or to re-enable infinite minting on a fresh unrenounced contract.",
a_en: "Distrust sudden migrations; in a serious project built properly from day one, a standard token never needs migrating."
},
{ id: 7, block: 1,
t_es: "Iceberg 07 — El Código Oculto 'Por Seguridad'",
s_es: "Al buscar el contrato en el explorador, el código aparece cifrado y los creadores dicen que lo ocultan 'para que la competencia no les copie la tecnología'.",
q_es: "Una excusa clásica para esconder puertas traseras que vacían fondos o bloquean ventas sin que nadie pueda leerlo.",
a_es: "Jamás pongas dinero en un contrato inteligente cuyo código fuente no esté publicado y verificado con marca verde en el explorador oficial.",
t_en: "Iceberg 07 — Closed Source Code 'For Security'",
s_en: "When checking the contract on the explorer, the code is unverified and creators claim they hide it 'so competitors cannot copy their tech'.",
q_en: "A classic excuse to conceal backdoors that drain funds or block sales where nobody can read them.",
a_en: "Never put money into a smart contract whose source code is not published and green-checkmark verified on the official explorer."
},
{ id: 8, block: 1,
t_es: "Iceberg 08 — El Límite Máximo de Venta por Billetera (MaxTx)",
s_es: "Compras $50 en tokens sin problema, pero cuando quieres vender todo junto la operación falla una y otra vez.",
q_es: "El creador redujo el límite máximo permitido por transacción a una cifra minúscula (por ejemplo, $0.50 por operación) para que te cueste más el peaje de red que lo que logras sacar.",
a_es: "Revisa en la lectura del contrato (Read Contract) los valores de transacción máxima antes de operar y exige propiedad renunciada.",
t_en: "Iceberg 08 — Tiny Max Sell Limit per Transaction (MaxTx)",
s_en: "You buy $50 worth of tokens smoothly, but when trying to sell it all at once the transaction fails repeatedly.",
q_en: "The creator lowered the maximum allowed amount per transaction to pennies (e.g., $0.50 per swap) so gas fees cost more than what you can withdraw.",
a_en: "Inspect max transaction limits under Read Contract before trading and require renounced ownership."
},
{ id: 9, block: 1,
t_es: "Iceberg 09 — El Token Clonado con el Mismo Nombre y Logo",
s_es: "Buscas el nombre de un proyecto conocido en un exchange descentralizado y eliges el primero que aparece con su logo oficial.",
q_es: "Cualquiera puede crear en dos minutos un token falso con el mismo nombre, símbolo e imagen para quedarse con el dinero de quienes buscan por nombre.",
a_es: "Nunca busques tokens por nombre ni símbolo; copia y pega siempre la dirección exacta del contrato desde la web oficial verificada.",
t_en: "Iceberg 09 — Cloned Token With Identical Name and Logo",
s_en: "You search a known project's name on a DEX and pick the first result showing its official logo.",
q_en: "Anyone can deploy a fake token in two minutes with the exact same name, ticker, and icon to trap people searching by name.",
a_en: "Never search tokens by name or symbol; always copy and paste the exact contract address from the verified official site."
},
{ id: 10, block: 1,
t_es: "Iceberg 10 — La Pausa de Emergencia Eterna (Pause)",
s_es: "El equipo anuncia que 'pausará temporalmente las transferencias' para hacer mantenimiento o frenar una caída de precio.",
q_es: "Un botón administrativo con el que congelan todo el mercado mientras ellos retiran fondos por detrás, dejando tus tokens atrapados para siempre.",
a_es: "Verifica que el contrato no tenga funciones de pausa (pause) bajo control de billeteras privadas.",
t_en: "Iceberg 10 — The Eternal Emergency Pause",
s_en: "The team announces it will 'temporarily pause transfers' for maintenance or to stop a price drop.",
q_en: "An admin switch freezing the entire market while insiders pull funds behind the scenes, leaving your tokens trapped forever.",
a_en: "Verify the smart contract has no pause function controlled by private wallets."
},
{ id: 11, block: 2,
t_es: "Iceberg 11 — El Retiro Total de Liquidez (Rug Pull Clásico)",
s_es: "Un pool recién abierto en un exchange descentralizado con buen movimiento inicial.",
q_es: "Los creadores conservaron las llaves del fondo de liquidez en su billetera privada y, en un segundo, retiran todas las monedas estables (USDT/USDC) o monedas nativas, dejando el token valiendo cero.",
a_es: "Exige siempre que las llaves del fondo de liquidez estén enviadas a una dirección de quema (0x000000000000000000000000000000000000dEaD) o bloqueadas en un contrato público auditado.",
t_en: "Iceberg 11 — Full Liquidity Pull (Classic Rug Pull)",
s_en: "A freshly opened DEX pool showing lively initial trading activity.",
q_en: "Creators kept the liquidity pool keys in their private wallet and withdraw all stablecoins or native coins in one second, dropping token value to zero.",
a_en: "Always require liquidity pool keys to be sent to a burn address (0x000000000000000000000000000000000000dEaD) or locked in an audited public contract."
},
{ id: 12, block: 2,
t_es: "Iceberg 12 — La Ilusión de la Capitalización Millonaria (Pool Casi Vacío)",
s_es: "Un token nuevo muestra en pantalla que vale '50 millones de dólares' en capitalización de mercado.",
q_es: "Un truco matemático: crearon 1,000 millones de fichas y pusieron apenas $300 dólares reales en el pool. Si alguien vende $100, el fondo se queda vacío y el precio cae un 90 %.",
a_es: "Ignora la capitalización de mercado en lanzamientos nuevos y revisa siempre cuánto efectivo real (monedas estables o nativas) respalda el pool.",
t_en: "Iceberg 12 — The Million-Dollar Market Cap Illusion (Nearly Empty Pool)",
s_en: "A brand-new token displays a '$50 million market cap' on screen.",
q_en: "A math trick: they minted 1 billion tokens and seeded only $300 real dollars in the pool. If someone sells $100, the pool empties and price crashes 90%.",
a_en: "Ignore market cap on new launches and always check how much real cash (stablecoins or native coins) backs the liquidity pool."
},
{ id: 13, block: 2,
t_es: "Iceberg 13 — El Vaciado Silencioso con Compras Grandes Falsas",
s_es: "Ves órdenes de compra grandes entrando cada minuto en el historial del token, dando sensación de fuerza.",
q_es: "Billeteras del mismo equipo comprando y vendiendo en ciclo para simular volumen atractivo mientras van sacando el efectivo real del pool poco a poco; ves compras grandes, pero el token cada vez vale menos.",
a_es: "Observa si la reserva real de monedas estables o nativas dentro del pool sube o baja con el paso de las horas en lugar de mirar solo el historial de operaciones.",
t_en: "Iceberg 13 — Silent Draining Masked by Fake Large Buys",
s_en: "You see large buy orders appearing every minute in the trade feed, creating an illusion of strength.",
q_en: "Team wallets wash-trading in a loop to simulate attractive volume while steadily siphoning real cash out of the pool; big buys show up, yet the token keeps losing value.",
a_en: "Watch whether actual native or stablecoin reserves inside the pool grow or shrink over hours instead of only watching trade history."
},
{ id: 14, block: 2,
t_es: "Iceberg 14 — El Saqueo en el Milisegundo Uno (Sniping Interno)",
s_es: "Esperas ansioso el segundo exacto del lanzamiento para comprar apenas abre el mercado.",
q_es: "Los mismos creadores programaron compras automáticas en el mismo bloque en que se creó el pool, acaparando el 60 % del suministro a precio de centavos para vendértelo segundos después.",
a_es: "Jamás compres en el primer minuto de un lanzamiento; espera con calma a que pasen las ventas de los bots iniciales y el mercado encuentre un precio real.",
t_en: "Iceberg 14 — Millisecond-One Looting (Insider Sniping)",
s_en: "You eagerly wait for the exact launch second to buy as soon as trading opens.",
q_en: "The creators themselves bundled automated buys in the exact block the pool was created, grabbing 60% of supply for pennies to dump on you seconds later.",
a_en: "Never buy in the first minute of a launch; wait calmly for initial bot dumps to pass and real price discovery to settle."
},
{ id: 15, block: 2,
t_es: "Iceberg 15 — El Deslizamiento (Slippage) Abierto al 20 % o Más",
s_es: "Tu compra falla por volatilidad y subes el deslizamiento permitido al 20 % o 30 % para que pase rápido.",
q_es: "Le das permiso al sistema para cobrarte hasta un 30 % más caro; bots detectan tu orden abierta, compran un milisegundo antes que tú para subir el precio y te venden inmediatamente encima (ataque sándwich).",
a_es: "Ajusta el deslizamiento manualmente al mínimo necesario según las reglas reales del contrato (por ejemplo, 4 % en Pons) y nunca lo dejes abierto al máximo.",
t_en: "Iceberg 15 — Wide-Open 20%+ Slippage Trap",
s_en: "Your swap fails due to volatility and you crank slippage tolerance up to 20% or 30% so it goes through quickly.",
q_en: "You authorize the system to charge you up to 30% extra; MEV bots spot your pending order, buy a millisecond ahead to push price up, and dump right onto you (sandwich attack).",
a_en: "Set slippage manually to the minimum required by actual contract rules (e.g., 4% on Pons) and never leave it wide open."
},
{ id: 16, block: 2,
t_es: "Iceberg 16 — El Posicionamiento Pagado en Indexadores (Falso Trending)",
s_es: "Abres un rastreador de precios y ves un token en el puesto #1 de tendencias con miles de transacciones.",
q_es: "Existen servicios pagados para impulsar fichas en rastreadores y bots que hacen cientos de microcompras de $0.10 para fabricar popularidad artificial.",
a_es: "No uses las listas de 'tendencias' como señal de seguridad; audita siempre el contrato, la liquidez real y la distribución de tenedores por tu cuenta.",
t_en: "Iceberg 16 — Paid Tracker Trending Manipulation",
s_en: "You open a price tracker and see a token ranked #1 trending with thousands of transactions.",
q_en: "Paid boosting services and volume bots execute hundreds of $0.10 micro-swaps to manufacture artificial popularity.",
a_en: "Never treat 'trending' lists as proof of safety; always audit the contract, real liquidity, and holder distribution yourself."
},
{ id: 17, block: 2,
t_es: "Iceberg 17 — La Reserva Interna del 50 % Disfrazada de 'Ecosistema'",
s_es: "Un gráfico bonito reparte el suministro entre 'Desarrollo, Marketing, Asesores y Tesorería', dejando solo un 15 % al público.",
q_es: "Más del 70 % de las monedas están en manos del equipo listas para venderse encima de los compradores apenas haya liquidez.",
a_es: "Desconfía de cualquier proyecto donde el equipo o fondos internos controlen más del 30 % del suministro total.",
t_en: "Iceberg 17 — 50%+ Insider Reserve Disguised as 'Ecosystem'",
s_en: "A slick chart splits supply across 'Development, Marketing, Advisors, and Treasury', leaving only 15% to the public.",
q_en: "Over 70% of coins sit in team-controlled wallets ready to dump on buyers as soon as liquidity arrives.",
a_en: "Distrust any launch where the team or internal funds control more than 30% of total supply."
},
{ id: 18, block: 2,
t_es: "Iceberg 18 — El Pool Fragmentado en Múltiples Pares",
s_es: "El proyecto abre cinco pools distintos al mismo tiempo (contra USDT, contra USDC, contra moneda nativa y contra otros tokens).",
q_es: "Al dividir la poca liquidez en varios fondos pequeños, cada pool queda débil y fácil de manipular con poco dinero.",
a_es: "Verifica cuál es el par principal único donde se concentra la liquidez real y bloqueada.",
t_en: "Iceberg 18 — Liquidity Fragmented Across Multiple Pairs",
s_en: "The project opens five separate pools at once (against USDT, USDC, native coin, and other tokens).",
q_en: "Splitting thin liquidity across multiple small pools leaves each pair fragile and easy to manipulate with little capital.",
a_en: "Identify the single primary trading pair where real locked liquidity is concentrated."
},
{ id: 19, block: 2,
t_es: "Iceberg 19 — El Precio Inicial Inflado por el Desarrollador",
s_es: "Un token sale directo al mercado con un precio altísimo y una gráfica que empieza cayendo en picada desde la primera vela.",
q_es: "El creador fijó un precio inicial artificialmente caro con muy poca liquidez para vender sus primeras fichas a precios irreales antes de que el mercado ajuste su valor real.",
a_es: "Espera siempre a que el activo pase su etapa de descubrimiento de precio y prioriza distribuciones directas a usuarios reales (Launchpools o Airdrops limpios).",
t_en: "Iceberg 19 — Developer-Inflated Initial Listing Price",
s_en: "A token hits the open market at a sky-high price with a chart plunging straight down from the very first candle.",
q_en: "The creator set an artificially expensive starting price with minimal liquidity to sell early tokens at inflated rates before market correction.",
a_en: "Always wait for price discovery to settle and favor direct user distributions (clean Launchpools or Airdrops)."
},
{ id: 20, block: 2,
t_es: "Iceberg 20 — La Quema Mágica como Cortina de Humo",
s_es: "El equipo anuncia con bombos que quemará el 40 % de los tokens del suministro para 'hacer subir el precio'.",
q_es: "Queman monedas que estaban guardadas en sus propias carteras sin circulación; eso no añade ni un solo centavo de liquidez al pool y suele usarse para distraer mientras venden otras billeteras.",
a_es: "Recuerda que quemar tokens no sube el precio por arte de magia; lo único que respalda el valor es la liquidez real y la demanda orgánica.",
t_en: "Iceberg 20 — The Magic Token Burn Smoke Screen",
s_en: "The team loudly announces it will burn 40% of token supply to 'push the price up'.",
q_en: "They burn uncirculated coins sitting in their own wallets; that adds zero cents of liquidity to the pool and often distracts while they dump other wallets.",
a_en: "Remember that burning tokens does not magically raise price; only real liquidity and organic demand back value."
}
]; 
ICEBERGS_DATA.push(
{ id: 21, block: 3,
t_es: "Iceberg 21 — La Preventa Eterna y el Reloj en Bucle",
s_es: "Una web con un contador regresivo que dice: '¡Quedan 45 minutos para cerrar la fase antes de subir de precio!'.",
q_es: "El reloj está programado para reiniciarse cada vez que recargas la página, manteniendo una urgencia psicológica falsa durante meses.",
a_es: "Actualiza el navegador para comprobar si el reloj vuelve atrás y recuerda que ningún proyecto serio tarda más de 3 meses en salir al mercado.",
t_en: "Iceberg 21 — The Endless Presale & Looping Countdown Clock",
s_es: "A website with a countdown timer saying: 'Only 45 minutes left before the phase closes and price increases!'.",
q_en: "The timer is scripted to reset back every time you refresh the page, keeping artificial psychological urgency alive for months.",
a_en: "Refresh your browser to see if the clock jumps backward, and remember no legitimate project takes more than 3 months to list."
},
{ id: 22, block: 3,
t_es: "Iceberg 22 — La Web Cerrada Tipo 'Hoja de Cálculo' (Saldo Dibujado)",
s_es: "Envías monedas estables a una página privada y tu perfil muestra que tus $100 ya subieron a $3,200.",
q_es: "No existe ningún token en la blockchain; son solo números escritos en una base de datos privada que los dueños cambian a su antojo para que invites a más personas.",
a_es: "Exige siempre un contrato inteligente verificable en el explorador público donde tus tokens lleguen directo a tu billetera desde el primer momento.",
t_en: "Iceberg 22 — Closed 'Spreadsheet' Website (Painted Balances)",
s_es: "You send stablecoins to a private site and your dashboard shows your $100 already grew to $3,200.",
q_en: "No token exists on the blockchain; they are merely numbers typed into a private database that operators edit at will so you invite more people.",
a_en: "Always demand a verifiable smart contract on the public explorer where tokens land directly inside your wallet from day one."
},
{ id: 23, block: 3,
t_es: "Iceberg 23 — El Falso 'Impuesto o Gas Externo' para Retirar",
s_es: "Intentas retirar tus supuestas ganancias de una plataforma privada y te piden depositar primero un 15 % extra en USDT para 'pagar impuestos o liberar el retiro'.",
q_es: "Una doble estafa. En blockchain, las comisiones de red se descuentan siempre del mismo saldo que envías, jamás se pagan mediante un depósito externo aparte.",
a_es: "Nunca envíes dinero adicional para 'desbloquear' un retiro; si te piden depositar para sacar tu propio dinero, ya estás dentro de una estafa.",
t_en: "Iceberg 23 — Fake 'Withdrawal Tax or External Gas' Fee",
s_es: "You try withdrawing supposed profits from a private platform and are asked to deposit an extra 15% in USDT first to 'pay taxes or unlock withdrawal'.",
q_en: "A double scam. On blockchain, network fees are always deducted from the balance you send—never paid via a separate external deposit.",
a_en: "Never send extra funds to 'unlock' a withdrawal; if they demand a deposit to release your own money, you are already inside a scam."
},
{ id: 24, block: 3,
t_es: "Iceberg 24 — Los Bonos Absurdos del 200 % al 500 % en Preventa",
s_es: "Te ofrecen el triple de tokens gratis si compras en la 'etapa VIP' o usas un código promocional.",
q_es: "Esos bonos son inflación pura; quienes recibieron fichas gratis o con 80 % de descuento venderán todo en el primer segundo de estreno, aplastando a quienes compraron sin bono.",
a_es: "Aléjate de preventas con bonos exagerados y busca reglas iguales para todos desde el segundo uno.",
t_en: "Iceberg 24 — Absurd 200% to 500% Presale Bonuses",
s_es: "They offer triple free tokens if you buy in the 'VIP stage' or enter a promo code.",
q_en: "Those bonuses are pure dilution; insiders who received free or 80%-discounted tokens will dump everything at second one, crushing non-bonus buyers.",
a_en: "Stay away from presales with inflated bonuses and look for equal rules for everyone from second one."
},
{ id: 25, block: 3,
t_es: "Iceberg 25 — La Auditoría de Fachada (Solo Revisaron la Página de Venta)",
s_es: "El proyecto presume un sello verde de 'Auditado por empresa externa' en su portada.",
q_es: "Pagaron una revisión rápida únicamente del contrato donde envías el dinero de la preventa, dejando completamente sin auditar el contrato final del token o la bóveda de liquidez.",
a_es: "Abre el informe real de auditoría y comprueba que la dirección del contrato revisado coincida letra por letra con el contrato del token que vas a comprar.",
t_en: "Iceberg 25 — Facade Audit (Only the Sale Page Was Checked)",
s_es: "The project displays a green 'Audited by External Firm' badge on its homepage.",
q_en: "They paid for a quick scan solely on the presale collection contract while leaving the final token contract and liquidity vault completely unaudited.",
a_en: "Open the actual audit PDF and verify that the audited contract address matches letter-for-letter the token contract you plan to buy."
},
{ id: 26, block: 3,
t_es: "Iceberg 26 — El Certificado de 'KYC Verificado' en PDF Anónimo",
s_es: "Muestran una insignia o documento PDF diciendo que el equipo 'pasó verificación de identidad'.",
q_es: "Empresas fantasma venden certificados de KYC usando prestanombres o documentos robados sin ningún respaldo legal real si el equipo desaparece con los fondos.",
a_es: "La verificación de identidad con respaldo legal real solo ocurre dentro de exchanges globales regulados y reconocidos, nunca en sellos decorativos de una web anónima.",
t_en: "Iceberg 26 — Anonymous PDF 'KYC Verified' Certificate",
s_es: "They showcase a badge or PDF claiming the team 'passed identity verification'.",
q_en: "Shell firms sell KYC certificates using straw men or stolen IDs with zero legal recourse if the team vanishes with funds.",
a_en: "Identity verification with real legal accountability happens only inside major regulated global exchanges—never via decorative badges on anonymous websites."
},
{ id: 27, block: 3,
t_es: "Iceberg 27 — El Falso Listado en Exchanges de Primer Nivel",
s_es: "Colocan los logos de los exchanges más grandes del mundo bajo el título 'Próximos listados confirmados'.",
q_es: "Pegaron imágenes de marcas famosas sin ningún acuerdo real para engañar a compradores nuevos antes de desaparecer.",
a_es: "Verifica siempre cualquier listado directamente en las noticias oficiales del exchange correspondiente, nunca en la web del proyecto que pide dinero.",
t_en: "Iceberg 27 — Fake Tier-1 Exchange Listings",
s_es: "They display logos of the world's largest exchanges under the banner 'Confirmed Upcoming Listings'.",
q_en: "They pasted famous brand logos with zero real agreements to trick new buyers before disappearing.",
a_en: "Always verify any listing directly on the official news feed of the respective exchange—never on the website asking for your money."
},
{ id: 28, block: 3,
t_es: "Iceberg 28 — La Reclamación Trampa que Te Come el Gas",
s_es: "Termina una preventa y te obligan a entrar a una página externa para 'reclamar' tus tokens pagando peaje de red elevado.",
q_es: "Mientras los usuarios pequeños pagan comisiones altas para intentar sacar $15 en tokens, los creadores y bots vacían el pool antes de que logres vender.",
a_es: "Prioriza lanzamientos en redes económicas donde los tokens entren directo a tu billetera o migren automáticamente sin páginas de reclamo manual.",
t_en: "Iceberg 28 — The Gas-Eating Claim Trap",
s_es: "A presale ends and forces you onto an external claim page to 'claim' your tokens while paying steep network gas.",
q_en: "While small buyers pay high gas trying to extract $15 worth of tokens, creators and bots drain the liquidity pool before you can sell.",
a_en: "Favor launches on low-cost networks where tokens land directly in your wallet or migrate automatically without manual claim pages."
},
{ id: 29, block: 3,
t_es: "Iceberg 29 — La Lista Blanca (Whitelist) con Robo de Datos",
s_es: "Para entrar a una supuesta 'lista VIP' te piden subir foto de tu documento de identidad, selfie y datos bancarios en un formulario web.",
q_es: "Una granja de robo de identidad para vender tus datos o abrir cuentas fraudulentas a tu nombre.",
a_es: "Jamás entregues documentos personales ni biometría en formularios de preventas o proyectos anónimos.",
t_en: "Iceberg 29 — Identity-Harvesting Whitelist Forms",
s_es: "To join a supposed 'VIP whitelist' they ask you to upload an ID photo, selfie, and bank details on a web form.",
q_en: "An identity-theft harvesting operation used to sell your personal data or open fraudulent accounts in your name.",
a_en: "Never submit personal IDs or biometrics on presale forms or anonymous project websites."
},
{ id: 30, block: 3,
t_es: "Iceberg 30 — Las Etapas Infinitas con Precio Escalera Falso",
s_es: "Anuncian 30 etapas de preventa donde el precio sube un 5 % cada semana, prometiendo que al salir valdrá 10 veces más.",
q_es: "Un precio dibujado por los dueños en su web sin respaldo real; al salir al mercado libre, nadie compra a ese precio artificial y cae un 95 % al instante.",
a_es: "Recuerda que el precio real de un activo lo fija la oferta y demanda en un pool abierto, nunca una tabla de etapas inventada por los vendedores.",
t_en: "Iceberg 30 — Endless Stages With Fake Staircase Pricing",
s_es: "They announce 30 presale stages where price climbs 5% every week, promising it will launch 10x higher.",
q_en: "A price painted on their website with zero real liquidity backing; once open trading starts, nobody buys at that artificial price and it plunges 95% instantly.",
a_en: "Remember an asset's real price is set by supply and demand in an open pool—never by a stage table invented by sellers."
},
{ id: 31, block: 4,
t_es: "Iceberg 31 — La Firma Silenciosa sin Gas (Permit)",
s_es: "Una web te pide firmar un mensaje de texto limpio que dice '0.00 de comisión de red' para verificar tu billetera.",
q_es: "Una autorización fuera de cadena (Permit) que le da permiso al atacante para vaciar tus monedas estables (USDT/USDC) minutos u horas después sin volver a pedirte confirmación.",
a_es: "Nunca firmes mensajes de texto incomprensibles en sitios nuevos aunque no cobren gas; usa una billetera desechable (burner) para explorar.",
t_en: "Iceberg 31 — Silent Gasless Signature (Permit)",
s_es: "A website asks you to sign a clean text message showing '0.00 network fee' to verify your wallet.",
q_en: "An off-chain Permit signature granting the attacker permission to drain your stablecoins (USDT/USDC) minutes or hours later without prompting you again.",
a_en: "Never sign unreadable text messages on unfamiliar sites even if gas is zero; use an isolated burner wallet to explore."
},
{ id: 32, block: 4,
t_es: "Iceberg 32 — El Permiso Ilimitado al Aprobar (Unlimited Approve)",
s_es: "Vas a intercambiar $10 en USDT en una aplicación nueva y pulsas 'Aprobar' sin leer la ventana emergente.",
q_es: "Por defecto, muchas aplicaciones piden permiso para gastar todos tus USDT presentes y futuros sin límite. Si esa página es maliciosa o la hackean meses después, vacían tu saldo entero.",
a_es: "Edita siempre el límite de aprobación al monto exacto que vas a usar en esa operación y revoca permisos viejos periódicamente.",
t_en: "Iceberg 32 — Unlimited Token Spending Approval",
s_es: "You go to swap $10 in USDT on a new app and click 'Approve' without reading the popup.",
q_en: "By default, many apps request unlimited spending rights over all your present and future USDT. If the site is malicious or hacked months later, your entire balance is drained.",
a_en: "Always edit the spending cap to the exact amount needed for that swap and revoke old approvals regularly."
},
{ id: 33, block: 4,
t_es: "Iceberg 33 — El Envenenamiento de Historial (Dirección Clonada)",
s_es: "Copias una dirección desde tu historial reciente de movimientos porque los primeros 4 y últimos 4 caracteres son idénticos a los de tu billetera.",
q_es: "Un bot generó una dirección que empieza y termina igual que la tuya y te envió una fracción minúscula (0.0001 USDT) para quedar arriba en tu historial esperando que te equivoques al copiar.",
a_es: "Jamás copies direcciones desde tu historial de transacciones; guarda tus direcciones seguras en tu libreta de contactos y revisa también los caracteres del centro.",
t_en: "Iceberg 33 — Address Poisoning (Cloned History Address)",
s_es: "You copy an address from your recent transaction history because its first 4 and last 4 characters match your own wallet.",
q_en: "A bot generated a vanity address matching your prefix and suffix and sent 0.0001 USDT so it sits at the top of your history waiting for a copy-paste mistake.",
a_en: "Never copy addresses from transaction history; save trusted addresses in your address book and check middle characters too."
},
{ id: 34, block: 4,
t_es: "Iceberg 34 — El Virus que Cambia tu Portapapeles al Pegar",
s_es: "Copias una dirección oficial desde una web segura y la pegas en tu billetera para enviar fondos.",
q_es: "Un programa malicioso instalado en tu computadora o teléfono detecta que copiaste una dirección cripto y la reemplaza en milisegundos por la del atacante.",
a_es: "Revisa siempre los primeros 5 y últimos 5 caracteres de la dirección después de haberla pegado en tu billetera, justo antes de pulsar enviar.",
t_en: "Iceberg 34 — Clipboard-Hijacking Malware",
s_es: "You copy an official address from a safe site and paste it into your wallet to send funds.",
q_en: "Malware on your computer or phone detects a crypto address in your clipboard and swaps it in milliseconds for the attacker's address.",
a_en: "Always double-check the first 5 and last 5 characters of the address after pasting it into your wallet right before hitting send."
},
{ id: 35, block: 4,
t_es: "Iceberg 35 — El Airdrop Sorpresa en tu Billetera",
s_es: "Encuentras miles de tokens desconocidos depositados gratis en tu cuenta que supuestamente valen cientos de dólares.",
q_es: "Una carnada envenenada. Al intentar venderlos o entrar al enlace escrito en el nombre del token, el contrato ejecuta una trampa para drenar tus monedas reales.",
a_es: "Nunca intentes vender, transferir ni interactuar con tokens desconocidos que aparezcan solos; simplemente ocúltalos de tu vista.",
t_en: "Iceberg 35 — Surprise Unsolicited Airdrop in Your Wallet",
s_es: "You find thousands of unknown tokens dropped free into your wallet supposedly worth hundreds of dollars.",
q_en: "Poisoned bait. Trying to sell them or visiting the URL written inside the token name triggers a trap designed to drain your real coins.",
a_en: "Never attempt to sell, transfer, or interact with unknown tokens dropped into your wallet; simply hide them."
},
{ id: 36, block: 4,
t_es: "Iceberg 36 — La Billetera o Extensión Clonada ('Wallet Oficial del Proyecto')",
s_es: "Un proyecto te pide descargar su propia billetera exclusiva o una extensión nueva para recibir recompensas.",
q_es: "Software espía diseñado para capturar tus 12 palabras de recuperación apenas las escribes o importas.",
a_es: "Usa únicamente billeteras reconocidas y auditadas a nivel mundial, descargadas desde sus sitios oficiales verificados, nunca aplicaciones creadas por un token nuevo.",
t_en: "Iceberg 36 — Fake 'Project Official Wallet' or Extension",
s_es: "A project asks you to download its own exclusive wallet app or browser extension to receive rewards.",
q_en: "Spyware engineered to steal your 12 recovery words the instant you type or import them.",
a_en: "Use only globally recognized, audited wallets downloaded from their verified official sites—never apps built by a new token."
},
{ id: 37, block: 4,
t_es: "Iceberg 37 — Los Anuncios Patrocinados Falsos en Buscadores",
s_es: "Buscas 'Uniswap' o un puente oficial en Google y haces clic en el primer resultado marcado como 'Patrocinado'.",
q_es: "Estafadores pagan publicidad para colocar páginas clonadas idénticas a las reales (cambiando una letra en el dominio) que vacían tu billetera apenas conectas.",
a_es: "Nunca entres a aplicaciones cripto desde anuncios de buscadores; guarda las direcciones reales en tus favoritos y verifica siempre la URL completa.",
t_en: "Iceberg 37 — Malicious Sponsored Search Engine Ads",
s_es: "You search 'Uniswap' or an official bridge on Google and click the top result labeled 'Sponsored'.",
q_en: "Scammers buy ads to place pixel-identical phishing clones (changing one letter in the domain) that drain your wallet upon connecting.",
a_en: "Never open crypto apps via search engine ads; bookmark real URLs and always verify the full domain name."
},
{ id: 38, block: 4,
t_es: "Iceberg 38 — Guardar tus 12 Palabras en Capturas de Pantalla o Nube",
s_es: "Tomas una foto a tus 12 palabras de recuperación o las guardas en un bloc de notas sincronizado en tu correo o nube para 'no perderlas'.",
q_es: "Cualquier virus que revise tu galería de fotos o una filtración de tu correo electrónico le entrega acceso total e irreversible a tus fondos desde cualquier lugar del mundo.",
a_es: "Escribe tus 12 palabras únicamente a mano en papel físico, guárdalas en un lugar seguro offline y jamás las escribas en dispositivos conectados a internet.",
t_en: "Iceberg 38 — Saving Your 12 Words in Screenshots or Cloud Notes",
s_es: "You snap a photo of your 12 recovery words or save them in a cloud-synced note or email 'so you won't lose them'.",
q_en: "Any photo-scanning malware or email breach hands complete, irreversible access to your funds from anywhere in the world.",
a_en: "Write your 12 words strictly by hand on physical paper, store them safely offline, and never type them on internet-connected devices."
},
{ id: 39, block: 4,
t_es: "Iceberg 39 — Mezclar tu Bóveda Principal con Pruebas Nuevas",
s_es: "Usas la misma billetera donde guardas tus ahorros para probar sitios nuevos, reclamar airdrops y operar memecoins.",
q_es: "Un solo clic equivocado o una firma maliciosa en una web experimental compromete todo tu capital acumulado.",
a_es: "Separa tus cuentas: mantén una billetera fría o principal intocable y crea siempre una billetera desechable (burner) con pocos centavos para explorar.",
t_en: "Iceberg 39 — Mixing Your Main Savings Vault With Experimental Sites",
s_es: "You use the exact same wallet holding your savings to test new dApps, claim airdrops, and trade memecoins.",
q_en: "One wrong click or malicious signature on an experimental site compromises your entire accumulated capital.",
a_en: "Segregate your accounts: keep a main vault untouchable and always use a separate burner wallet funded with pennies to explore."
},
{ id: 40, block: 4,
t_es: "Iceberg 40 — El Bloqueo de Nivel de Contratos (SetApprovalForAll)",
s_es: "Una web te pide permiso para gestionar una colección de NFTs o fichas de juego para 'ponerlos a trabajar'.",
q_es: "Esa función entrega control absoluto sobre todos los artículos de esa colección en tu billetera, permitiendo que los transfieran fuera en un segundo.",
a_es: "Lee con calma qué tipo de permiso solicita tu billetera antes de confirmar y desconecta el sitio en cuanto termines de usarlo.",
t_en: "Iceberg 40 — Collection-Wide Control Approval (SetApprovalForAll)",
s_es: "A site asks permission to manage an NFT collection or gaming items so you can 'stake or put them to work'.",
q_en: "That function grants total control over every item from that collection in your wallet, letting attackers transfer them out in one second.",
a_en: "Read carefully what permission type your wallet displays before confirming and disconnect the site once finished."
},
{ id: 41, block: 5,
t_es: "Iceberg 41 — Videos de Inteligencia Artificial (Deepfakes) y Sorteos 'Envía 1 y Recibe 2'",
s_es: "Una transmisión en vivo en redes sociales donde el supuesto fundador de una blockchain conocida promete duplicar todas las monedas estables o nativas que envíes a una dirección durante 30 minutos.",
q_es: "Un video generado o doblado con Inteligencia Artificial sobre cuentas robadas para darle apariencia real a una estafa de envío directo.",
a_es: "Ningún fundador ni proyecto real jamás te pedirá enviar fondos con promesa de devolverte el doble; desconfía al instante de cualquier sorteo que exija depósito previo.",
t_en: "Iceberg 41 — AI Deepfake Videos & 'Send 1, Get 2 Back' Giveaways",
s_es: "A social media livestream where a famous blockchain founder promises to double any stablecoins or native coins sent to an address for 30 minutes.",
q_en: "An AI-generated or dubbed video broadcast over hijacked accounts to make a direct-send scam look authentic.",
a_en: "No legitimate founder or project will ever ask you to send funds promising double back; instantly reject any giveaway requiring a deposit."
},
{ id: 42, block: 5,
t_es: "Iceberg 42 — El Moderador Clonado en Mensaje Privado",
s_es: "Haces una pregunta pública en un canal y segundos después te escribe por privado alguien con el mismo nombre y foto del administrador ofreciendo ayuda.",
q_es: "Bots vigilando chats públicos para escribirle primero a los usuarios nuevos y enviarles enlaces maliciosos de 'soporte técnico'.",
a_es: "Recuerda la regla de oro: los equipos serios nunca te escriben primero por mensaje privado. Bloquea mensajes directos de desconocidos.",
t_en: "Iceberg 42 — Cloned Moderator Sliding Into Your DMs",
s_es: "You ask a public question in a channel and seconds later someone with the exact admin name and avatar DMs you offering help.",
q_en: "Bots monitor public chats to DM newcomers first and send malicious 'tech support' phishing links.",
a_en: "Remember the golden rule: real teams never message you first via DM. Disable direct messages from strangers."
},
{ id: 43, block: 5,
t_es: "Iceberg 43 — El AMA en Video que Termina en Solo Chat de Texto",
s_es: "Un equipo anuncia que dará la cara en video en vivo para responder preguntas, pero minutos antes alega un 'fallo de cámara o conexión' y lo hace solo por texto.",
q_es: "Una excusa planificada para ocultar su verdadera identidad y evitar quedar grabados mientras recogen fondos.",
a_es: "Desconfía de equipos anónimos que cancelan apariciones en vivo con excusas técnicas cada vez que toca mostrar quiénes son.",
t_en: "Iceberg 43 — Video AMA That Suddenly Turns Into Text-Only Chat",
s_es: "A team announces a live video AMA to answer questions, then minutes prior blames a 'camera or internet glitch' and switches to text chat.",
q_en: "A planned excuse to hide their real identities and avoid being recorded while collecting funds.",
a_en: "Distrust anonymous teams that cancel live appearances with technical excuses whenever it is time to show who they are."
},
{ id: 44, block: 5,
t_es: "Iceberg 44 — Grupos Inflados con Bots y Censura Instantánea",
s_es: "Un canal con 50,000 miembros donde cientos de cuentas escriben al mismo tiempo '¡Mejor proyecto del año, compré $5,000!'.",
q_es: "Granjas de bots repitiendo mensajes programados; si alguien hace una pregunta seria sobre el código o la liquidez, lo expulsan y borran su mensaje en segundos.",
a_es: "Haz una pregunta técnica básica sobre el contrato en su canal público: si te banean o evaden la respuesta, sal de ahí de inmediato.",
t_en: "Iceberg 44 — Bot-Inflated Channels & Instant Censorship",
s_es: "A 50,000-member channel where hundreds of accounts type simultaneously 'Best project of the year, just bought $5,000!'.",
q_en: "Bot farms repeating scripted hype; if anyone asks a serious question about code or liquidity, they get banned and deleted in seconds.",
a_en: "Ask a basic technical question about the contract in their public chat: if they ban you or dodge it, walk away immediately."
},
{ id: 45, block: 5,
t_es: "Iceberg 45 — Influencers Pagados sin Aviso de Publicidad",
s_es: "Varios creadores de contenido grandes publican el mismo día videos recomendando un token nuevo como 'la oportunidad secreta que acaban de descubrir'.",
q_es: "Campañas pagadas donde los promotores recibieron tokens gratis o dinero por adelantado y venden sus monedas apenas sus seguidores entran a comprar.",
a_es: "Nunca compres por recomendación de terceros; audita siempre el contrato y la distribución de tenedores por ti mismo.",
t_en: "Iceberg 45 — Undisclosed Paid Influencer Shills",
s_es: "Several large content creators post videos on the same day hyping a new token as 'a hidden gem they just discovered'.",
q_en: "Coordinated paid campaigns where promoters received free tokens or upfront cash and dump onto followers as soon as they buy.",
a_en: "Never buy based on third-party shills; always audit the contract and holder distribution yourself."
},
{ id: 46, block: 5,
t_es: "Iceberg 46 — Capturas de Pantalla de Ganancias Editadas",
s_es: "Cuentas en redes sociales muestran capturas de ganancias del +2,500 % invitándote a copiar sus señales o entrar a su grupo privado.",
q_es: "Imágenes manipuladas en segundos o cuentas de demostración sin dinero real creadas para venderte cursos, señales o usar tu compra como salida.",
a_es: "En cripto, las capturas de pantalla no prueban nada; lo único verificable son los enlaces públicos en el explorador de bloques.",
t_en: "Iceberg 46 — Edited Profit Screenshots",
s_es: "Social media accounts post +2,500% profit screenshots inviting you to copy their signals or join a VIP group.",
q_en: "Images doctored in seconds or paper-trading demo accounts created to sell you courses, signals, or use your buy as exit liquidity.",
a_en: "In crypto, screenshots prove nothing; the only verifiable proof is a public block explorer transaction link."
},
{ id: 47, block: 5,
t_es: "Iceberg 47 — El Secuestro de Cuentas Oficiales Antiguas",
s_es: "Una cuenta oficial de un proyecto conocido publica de repente un enlace urgente de 'reclamación de airdrop' con los comentarios bloqueados.",
q_es: "Atacantes robaron el acceso a la cuenta oficial y publican un enlace malicioso mientras bloquean las respuestas para que nadie pueda advertir en los comentarios.",
a_es: "Si ves un anuncio urgente de regalo o reclamo con comentarios cerrados en una cuenta oficial, detente y verifica por otros canales antes de hacer clic.",
t_en: "Iceberg 47 — Hijacked Legacy Official Accounts",
s_es: "A known project's official account suddenly posts an urgent 'airdrop claim' link with replies disabled.",
q_en: "Attackers compromised the official account and posted a wallet drainer link while locking replies so nobody can warn others.",
a_en: "If you see an urgent giveaway or claim post with locked replies on an official account, stop and verify via other channels before clicking."
},
{ id: 48, block: 5,
t_es: "Iceberg 48 — Notas de Prensa Pagadas como si Fueran Noticias Reales",
s_es: "El proyecto comparte enlaces de medios financieros conocidos hablando maravillas de su lanzamiento.",
q_es: "Comunicados de prensa pagados (publinotas) donde el medio publica cualquier texto que le envíes a cambio de una tarifa sin investigar si el proyecto es real.",
a_es: "Lee la letra pequeña al inicio o final del artículo (suele decir 'Contenido patrocinado' o 'Press Release') y nunca lo tomes como garantía de seguridad.",
t_en: "Iceberg 48 — Paid Press Releases Disguised as Real News",
s_es: "The project shares links from recognizable financial outlets praising its launch.",
q_en: "Paid press releases where outlets publish whatever copy is submitted for a fee without investigating legitimacy.",
a_en: "Read the fine print at the top or bottom ('Sponsored Content' or 'Press Release') and never treat media articles as safety guarantees."
},
{ id: 49, block: 5,
t_es: "Iceberg 49 — El Falso 'Soporte Técnico' en Formularios Web",
s_es: "Buscas ayuda por un error en una aplicación y encuentras un enlace de 'Atención al Cliente' que te pide escribir tus 12 palabras para 'sincronizar el nodo'.",
q_es: "Ningún soporte técnico en blockchain existe ni puede ayudarte pidiéndote tus palabras secretas.",
a_es: "Jamás escribas tus 12 palabras en ninguna página web, formulario o chat bajo ninguna circunstancia.",
t_en: "Iceberg 49 — Fake 'Customer Support' Web Forms",
s_es: "You search for help with an app error and find a 'Support Desk' link asking you to enter your 12 words to 'sync your node'.",
q_en: "No blockchain tech support exists that can ever help you by asking for your secret recovery words.",
a_en: "Never enter your 12 recovery words into any website, form, or chat under any circumstances."
},
{ id: 50, block: 5,
t_es: "Iceberg 50 — El Reciclaje Silencioso de Proyecto (Slow Rug)",
s_es: "El equipo deja de publicar poco a poco, dice que 'están trabajando en silencio' y meses después cambian el nombre y logo del canal para lanzar otro token.",
q_es: "Abandonan el proyecto anterior tras vaciar sus billeteras sin hacer ruido para repetir exactamente el mismo ciclo con nuevos compradores.",
a_es: "Revisa el historial anterior de los canales y contratos relacionados antes de confiar en un cambio de marca repentino.",
t_en: "Iceberg 50 — Silent Project Recycling (Slow Rug)",
s_es: "The team gradually stops posting, claims they are 'building quietly', and months later rebrands the channel to launch another token.",
q_en: "They abandon the prior token after quietly draining wallets to repeat the exact same cycle with fresh buyers.",
a_en: "Check the prior history of channels and related contracts before trusting a sudden rebrand."
}
); 
ICEBERGS_DATA.push(
{ id: 51, block: 6,
t_es: "Iceberg 51 — El Exchange Clonado que No Deja Retirar",
s_es: "Una plataforma de intercambio con gráficas en vivo que te regala un bono de $500 USDT solo por registrarte y depositar $50 para activarlo.",
q_es: "Un sitio web falso controlado por estafadores donde todas las operaciones son simuladas y el botón de retiro nunca funciona sin exigirte más depósitos.",
a_es: "Opera únicamente en exchanges globales reconocidos y verificados desde sus dominios oficiales; nadie regala $500 dólares reales por abrir una cuenta.",
t_en: "Iceberg 51 — Cloned Exchange That Blocks Withdrawals",
s_en: "A trading platform with live charts offering a $500 USDT signup bonus once you deposit $50 to activate it.",
q_en: "A fake website run by scammers where every trade is simulated and the withdrawal button never works without demanding more deposits.",
a_en: "Trade strictly on recognized, verified global exchanges via their official domains; nobody gives away $500 real dollars just for opening an account."
},
{ id: 52, block: 6,
t_es: "Iceberg 52 — La Trampa del 'Arbitraje Garantizado' entre Exchanges",
s_es: "Un video o mensaje te muestra que una moneda cuesta $1.00 en un exchange conocido y $1.18 en otra plataforma desconocida, prometiendo ganancias fáciles comprando barato y vendiendo caro.",
q_es: "La segunda plataforma es una web trampa creada por los mismos estafadores; en cuanto envías tus monedas estables allí para venderlas, tu saldo queda atrapado para siempre.",
a_es: "Desconfía de diferencias de precio milagrosas hacia plataformas desconocidas y verifica siempre la reputación real de cualquier sitio antes de depositar.",
t_en: "Iceberg 52 — The 'Guaranteed Arbitrage' Exchange Trap",
s_en: "A video or message shows a coin trading at $1.00 on a major exchange and $1.18 on an unknown platform, promising easy buy-low sell-high profits.",
q_en: "The second platform is a trap website built by the same scammers; as soon as you send stablecoins there to sell, your balance is trapped forever.",
a_en: "Distrust miraculous price gaps pointing to unknown platforms and always verify any site's real reputation before depositing."
},
{ id: 53, block: 6,
t_es: "Iceberg 53 — Rendimientos Fijos Absurdos (APY del 2 % Diario o 500 % Anual)",
s_es: "Una aplicación promete pagarte intereses fijos diarios sobre tus monedas estables (USDT/USDC) o sobre su propio token sin riesgo alguno.",
q_es: "Un esquema piramidal clásico (Ponzi) que paga a los primeros con el dinero de los nuevos hasta que dejan de entrar depósitos y la página desaparece.",
a_es: "Recuerda que en finanzas reales ningún rendimiento fijo exorbitante es sostenible sin riesgo extremo; si no ves de dónde sale la ganancia real, tú eres el producto.",
t_en: "Iceberg 53 — Absurd Fixed Yields (2% Daily or 500% APY)",
s_en: "An app promises fixed daily interest on your stablecoins (USDT/USDC) or its native token with zero risk.",
q_en: "A classic Ponzi scheme paying early entrants with new deposits until inflows slow down and the website vanishes.",
a_en: "Remember in real finance no exorbitant fixed yield is sustainable without extreme risk; if you cannot see where real revenue comes from, you are the yield."
},
{ id: 54, block: 6,
t_es: "Iceberg 54 — El Staking Bloqueado con Inflación Infinita",
s_es: "Bloqueas tus tokens por 6 meses para ganar un '300 % de recompensa anual' en la misma moneda.",
q_es: "El contrato imprime millones de monedas nuevas para pagarte esos intereses, haciendo que el precio caiga un 95 % mientras tus tokens siguen bloqueados sin poder venderse.",
a_es: "Calcula siempre si las recompensas provienen de ingresos reales del protocolo o simplemente de imprimir más tokens que destruyen su propio valor.",
t_en: "Iceberg 54 — Locked Staking Powered by Infinite Inflation",
s_en: "You lock your tokens for 6 months to earn a '300% annual reward' paid in the exact same token.",
q_en: "The contract mints millions of new coins to pay those rewards, crashing the price by 95% while your tokens remain locked and unsellable.",
a_en: "Always check whether rewards come from real protocol revenue or simply printing more tokens that destroy their own value."
},
{ id: 55, block: 6,
t_es: "Iceberg 55 — El Falso Agente de Retiro o 'Recuperador de Fondos'",
s_es: "Tras perder dinero en una estafa, aparece alguien en comentarios asegurando que conoce a un 'experto en ciberseguridad' que recupera fondos perdidos en blockchain.",
q_es: "Una segunda estafa dirigida a personas vulnerables; te pedirán dinero por adelantado para 'herramientas de rastreo' y volverán a robarte.",
a_es: "Nadie en el mundo puede revertir ni recuperar transacciones confirmadas en blockchain; bloquea de inmediato a cualquiera que ofrezca servicios de recuperación.",
t_en: "Iceberg 55 — Fake Withdrawal Agent or 'Fund Recovery Hacker'",
s_en: "After losing money to a scam, someone comments claiming to know a 'cybersecurity expert' who recovers lost blockchain funds.",
q_en: "A secondary scam targeting vulnerable victims; they demand upfront fees for 'tracing software' and rob you a second time.",
a_en: "Nobody in the world can reverse or recover confirmed blockchain transactions; immediately block anyone offering recovery services."
},
{ id: 56, block: 6,
t_es: "Iceberg 56 — El Comercio P2P con Comprobantes Bancarios Falsos",
s_es: "Vendes monedas estables (USDT) persona a persona y el comprador te envía una captura de transferencia bancaria apurándote para que liberes las monedas ya.",
q_es: "Una imagen editada o una transferencia revocable; si liberas tus USDT antes de ver el dinero firme en tu cuenta bancaria, pierdes ambas cosas.",
a_es: "Abre directamente tu aplicación bancaria oficial, confirma que el saldo esté acreditado y disponible antes de liberar un solo centavo en cripto.",
t_en: "Iceberg 56 — P2P Trading With Fake Bank Transfer Receipts",
s_en: "You sell stablecoins (USDT) peer-to-peer and the buyer sends a bank transfer screenshot rushing you to release the crypto immediately.",
q_en: "An edited image or reversible transfer; if you release your USDT before seeing settled funds in your bank account, you lose both.",
a_en: "Open your official banking app directly and verify that cleared funds are available before releasing a single cent of crypto."
},
{ id: 57, block: 6,
t_es: "Iceberg 57 — La Cuenta Alquilada o 'Mula Financiera'",
s_es: "Te ofrecen pagarte una comisión fácil por recibir dinero en tu banco o exchange y enviarlo convertido en monedas estables a otra dirección.",
q_es: "Lavado de dinero proveniente de estafas o robos; cuando las víctimas denuncien, el rastro legal caerá directamente sobre tu identidad y cuentas bancarias.",
a_es: "Jamás prestes tus cuentas bancarias ni de exchange para mover dinero de desconocidos bajo ninguna circunstancia.",
t_en: "Iceberg 57 — Rented Account or 'Money Mule' Trap",
s_en: "Someone offers an easy commission to receive money in your bank or exchange account and forward it as stablecoins to another address.",
q_en: "Laundering stolen or scammed money; when victims file police reports, the legal trail lands directly on your identity and bank accounts.",
a_en: "Never lend your bank or exchange accounts to move money for strangers under any circumstances."
},
{ id: 58, block: 6,
t_es: "Iceberg 58 — El Bot de Trading Automático con Acceso Total (API)",
s_es: "Conectas un supuesto bot de inteligencia artificial a tu cuenta de exchange mediante claves API prometiendo ganancias automáticas.",
q_es: "Si activaste permisos de retiro o si el bot manipula pares sin liquidez para comprarse a sí mismo caro usando tu saldo, vacían tu cuenta en minutos.",
a_es: "Nunca entregues claves API de tus cuentas a plataformas desconocidas ni actives permisos de retiro en aplicaciones externas.",
t_en: "Iceberg 58 — Automated Trading Bot With Full API Access",
s_en: "You link a supposed AI trading bot to your exchange account via API keys promising automated profits.",
q_en: "If withdrawal permissions are enabled or the bot trades illiquid pairs against itself using your balance, your account is drained in minutes.",
a_en: "Never hand API keys to unknown platforms and never enable withdrawal permissions on third-party apps."
},
{ id: 59, block: 6,
t_es: "Iceberg 59 — El Falso 'Impuesto de Lavado de Dinero' en Exchanges Piratas",
s_es: "Una plataforma desconocida congela tu retiro alegando una supuesta 'investigación fiscal' y te pide depositar un 20 % adicional para verificar tu cuenta.",
q_es: "Una extorsión digital sobre fondos que ya controlan; ningún exchange regulado pide depósitos externos para desbloquear investigaciones.",
a_es: "Nunca envíes dinero extra para liberar saldos retenidos en sitios no regulados.",
t_en: "Iceberg 59 — Fake 'Anti-Money Laundering Tax' on Rogue Exchanges",
s_en: "An unfamiliar platform freezes your withdrawal claiming a 'tax audit' and demands an extra 20% deposit to verify your account.",
q_en: "Digital extortion over funds they already control; no regulated exchange asks for external deposits to clear investigations.",
a_en: "Never send extra money to unlock frozen balances on unregulated websites."
},
{ id: 60, block: 6,
t_es: "Iceberg 60 — Las Señales VIP con Manipulación de Baja Liquidez (Pump & Dump)",
s_es: "Entras a un grupo que anuncia: '¡Mañana a las 3:00 PM compraremos todos juntos una moneda sorpresa que subirá 500 %!'.",
q_es: "Los organizadores compraron esa moneda días antes; cuando el grupo entra a comprar en masa, ellos venden todo encima dejando a los miembros atrapados en pérdidas.",
a_es: "Aléjate de grupos de 'señales coordinadas'; cuando te avisan que todos van a comprar juntos, tú eres la liquidez de salida de quien organizó el grupo.",
t_en: "Iceberg 60 — VIP Signals & Low-Liquidity Pump-and-Dump Groups",
s_en: "You join a group announcing: 'Tomorrow at 3:00 PM we all buy a mystery coin together that will pump 500%!'.",
q_en: "Organizers bought that coin days earlier; when members rush in to buy together, organizers dump everything onto them.",
a_en: "Stay away from 'coordinated pump' groups; when told everyone is buying together, you are the exit liquidity for the organizers."
},
{ id: 61, block: 7,
t_es: "Iceberg 61 — Enviar Fondos por la Red Equivocada (ERC-20 vs. Layer 2)",
s_es: "Envías monedas nativas o estables desde un exchange hacia tu billetera eligiendo la primera red que aparece en la lista sin revisar compatibilidad.",
q_es: "Si envías por una red incompatible o sin soporte en el destino, tus fondos quedan varados o requieren procesos técnicos complejos (y a veces imposibles) para rescatarlos.",
a_es: "Verifica siempre que la red de salida y la red de destino sean exactamente la misma (por ejemplo, Robinhood Chain — Chain ID: 4663) antes de confirmar.",
t_en: "Iceberg 61 — Sending Funds Over the Wrong Network (ERC-20 vs. Layer 2)",
s_en: "You withdraw native coins or stablecoins from an exchange to your wallet picking the first network listed without checking compatibility.",
q_en: "Sending via an unsupported or mismatched network leaves funds stranded or requires complex (sometimes impossible) recovery steps.",
a_en: "Always verify that the sending network and receiving network match identically (for example, Robinhood Chain — Chain ID: 4663) before confirming."
},
{ id: 62, block: 7,
t_es: "Iceberg 62 — El Puente Improvisado Creado por el Mismo Proyecto",
s_es: "Un token nuevo te pide usar su propio puente experimental para pasar tus monedas estables desde otra red hacia su ecosistema.",
q_es: "Los puentes privados sin auditoría profunda son el punto más débil de cripto; pueden tener puertas traseras para quedarse con los fondos depositados o sufrir hackeos totales.",
a_es: "Usa únicamente puentes oficiales de la red o agregadores reconocidos y auditados con trayectoria comprobada.",
t_en: "Iceberg 62 — Custom Unaudited Bridge Built by the Same Project",
s_en: "A new token asks you to use its own experimental bridge to move stablecoins from another chain into its ecosystem.",
q_en: "Private bridges lacking deep audits are crypto's weakest link; they may hide backdoors to keep deposited funds or suffer total exploits.",
a_en: "Use strictly official network bridges or recognized, audited cross-chain aggregators with proven track records."
},
{ id: 63, block: 7,
t_es: "Iceberg 63 — La Red RPC Maliciosa Agregada Manualmente",
s_es: "Una página te pide añadir una red personalizada en tu billetera copiando datos técnicos de un blog desconocido.",
q_es: "Un servidor RPC malicioso puede mostrar saldos falsos en tu pantalla o redirigir tus transacciones sin que notes lo que ocurre realmente en cadena.",
a_es: "Añade redes únicamente desde fuentes oficiales verificadas o exploradores reconocidos (como blockscout.com y robin.etherscan.io).",
t_en: "Iceberg 63 — Malicious Custom RPC Network Added Manually",
s_en: "A website asks you to add a custom network to your wallet by copying technical parameters from an unknown blog.",
q_en: "A malicious RPC endpoint can spoof fake balances on your screen or manipulate transaction routing without you noticing what happens on-chain.",
a_en: "Add networks strictly from verified official documentation or recognized explorers (such as blockscout.com and robin.etherscan.io)."
},
{ id: 64, block: 7,
t_es: "Iceberg 64 — Quedarse Sin Moneda Nativa para Pagar el Gas (Barco Varado)",
s_es: "Pulsas el botón 'Max' (100 %) para convertir todo tu saldo nativo en un token y luego quieres venderlo o moverlo.",
q_es: "Sin una pequeña fracción de moneda nativa (como ETH en Robinhood Chain) en tu billetera, la red no puede cobrar el peaje de validación y tus tokens quedan inmóviles hasta que recargues gas.",
a_es: "Deja siempre una pequeña reserva de moneda nativa sin tocar antes de hacer cualquier intercambio.",
t_en: "Iceberg 64 — Running Out of Native Gas Coin (Stranded Ship)",
s_en: "You hit 'Max' (100%) to swap your entire native balance into a token and later try to sell or transfer it.",
q_en: "Without a small fraction of native gas coin (such as ETH on Robinhood Chain) in your wallet, the network cannot process validation fees and your tokens stay stuck until you top up gas.",
a_en: "Always leave a small spare reserve of native gas coin untouched before executing any swap."
},
{ id: 65, block: 7,
t_es: "Iceberg 65 — El Envoltorio Falso de Monedas (Fake Wrapped Tokens)",
s_es: "Compras una versión supuestamente 'envuelta' de Bitcoin, Ethereum o USDT en una red secundaria a mitad de precio.",
q_es: "Un token falso con el mismo nombre sin ningún respaldo real ni posibilidad de canjearse por la moneda verdadera.",
a_es: "Verifica siempre el contrato oficial del activo puenteado en el explorador de la red antes de intercambiarlo.",
t_en: "Iceberg 65 — Fake Wrapped Coins (Counterfeit Bridged Assets)",
s_en: "You buy a supposedly 'wrapped' version of Bitcoin, Ethereum, or USDT on a secondary chain at half price.",
q_en: "A counterfeit token sharing the same ticker with zero real backing and no way to redeem it for the underlying asset.",
a_en: "Always verify the official bridged asset contract address on the network's block explorer before trading."
},
{ id: 66, block: 7,
t_es: "Iceberg 66 — Olvidar el Memo o Tag al Enviar a Exchanges",
s_es: "Envías monedas desde tu billetera hacia tu cuenta en un exchange en redes que comparten una misma dirección general para todos los usuarios.",
q_es: "Sin el código identificador (Memo o Tag), el sistema del exchange recibe las monedas pero no sabe a qué usuario acreditárselas.",
a_es: "Revisa siempre si el depósito pide Memo/Tag y haz primero una prueba mínima con centavos.",
t_en: "Iceberg 66 — Forgetting the Memo or Destination Tag on Exchange Deposits",
s_en: "You send coins from your wallet to an exchange account on networks sharing one deposit address across all users.",
q_en: "Without the identifier code (Memo or Tag), the exchange receives the coins but cannot automatically credit your personal account.",
a_en: "Always check whether a deposit requires a Memo/Tag and run a tiny penny test first."
},
{ id: 67, block: 7,
t_es: "Iceberg 67 — Enviar Tokens Directamente al Contrato del Token",
s_es: "En lugar de poner tu propia dirección de recepción, pegas por error la dirección del contrato inteligente del token para enviarlo allí.",
q_es: "La mayoría de contratos estándar no tienen función de rescate; los tokens enviados directo a su propio contrato quedan atrapados para siempre.",
a_es: "Verifica siempre dos veces que la dirección de destino pertenezca a tu billetera personal y nunca al contrato del token.",
t_en: "Iceberg 67 — Sending Tokens Directly to the Token's Own Contract Address",
s_en: "Instead of pasting your personal receiving wallet, you accidentally paste the token's smart contract address as the recipient.",
q_en: "Most standard contracts lack a rescue function; tokens sent directly to their own contract address are trapped permanently.",
a_en: "Always double-check that the destination address belongs to your personal wallet and never to the token contract."
},
{ id: 68, block: 7,
t_es: "Iceberg 68 — Confundir Redes de Prueba (Testnet) con Dinero Real",
s_es: "Alguien te envía millones de monedas de prueba diciendo que valen dinero real o te vende fichas de una red Testnet a cambio de USDT reales.",
q_es: "Las redes de prueba sirven solo para desarrolladores y sus monedas son gratuitas y sin ningún valor económico.",
a_es: "Confirma siempre el Chain ID oficial de la red principal (Mainnet) antes de aceptar o comprar cualquier activo.",
t_en: "Iceberg 68 — Confusing Testnet Coins With Real Mainnet Money",
s_en: "Someone sends you millions of test coins claiming they hold real value or sells Testnet tokens for real USDT.",
q_en: "Test networks exist strictly for developers and their tokens are free faucets with zero monetary value.",
a_en: "Always confirm the official Mainnet Chain ID before accepting or purchasing any asset."
},
{ id: 69, block: 7,
t_es: "Iceberg 69 — La Congestión de Red y el Peaje Más Caro que la Compra",
s_es: "Compras $15 de un token en una red congestionada donde cada movimiento cuesta $30 o $50 en comisiones de red.",
q_es: "Quedas atrapado matemáticamente porque vender tus monedas cuesta más en peaje de red que el valor total de lo que compraste.",
a_es: "Practica y opera con montos pequeños únicamente en redes rápidas y económicas de Segunda Capa (como Robinhood Chain) donde las comisiones sean de centavos.",
t_en: "Iceberg 69 — Network Congestion & Gas Fees Higher Than Your Purchase",
s_en: "You buy $15 of a token on a congested network where every transaction costs $30 or $50 in gas.",
q_en: "You are mathematically trapped because selling your tokens costs more in gas fees than the entire value of what you hold.",
a_en: "Practice and trade small amounts strictly on fast, low-cost Layer 2 networks (like Robinhood Chain) where fees cost pennies."
},
{ id: 70, block: 7,
t_es: "Iceberg 70 — El Puente Falso en Resultados de Búsqueda",
s_es: "Buscas cómo cruzar fondos a una red nueva y entras al primer enlace que promete 'puente instantáneo sin comisiones'.",
q_es: "Una web trampa que recibe tus fondos en la red de origen y nunca los entrega en la red de destino.",
a_es: "Utiliza exclusivamente los puentes enlazados desde la documentación oficial de la red o plataformas auditadas reconocidas.",
t_en: "Iceberg 70 — Fake Cross-Chain Bridge in Search Engine Results",
s_en: "You search how to bridge funds to a new network and click the top link promising an 'instant zero-fee bridge'.",
q_en: "A trap website that takes your deposit on the source chain and never delivers funds on the destination chain.",
a_en: "Use exclusively bridges linked from official network documentation or recognized audited platforms."
},
{ id: 71, block: 8,
t_es: "Iceberg 71 — El Juego 'Play-to-Earn' sin Economía Real",
s_es: "Un juego te pide comprar un personaje o herramienta por $200 prometiendo que recuperarás tu dinero jugando en 15 días.",
q_es: "Un esquema que depende exclusivamente de que entren jugadores nuevos comprando entradas; cuando se frena el ingreso de usuarios, la moneda del juego cae un 99 %.",
a_es: "Recuerda que los juegos saludables se disfrutan por diversión o aprendizaje práctico con centavos, nunca como promesa de sueldo garantizado.",
t_en: "Iceberg 71 — 'Play-to-Earn' Game With No Sustainable Economy",
s_en: "A game asks you to buy a character or item for $200 promising you will earn your money back playing in 15 days.",
q_en: "A scheme relying entirely on new players buying entry packs; once user growth slows, the in-game token crashes 99%.",
a_en: "Remember healthy games are played for fun or practical penny learning—never as a guaranteed paycheck."
},
{ id: 72, block: 8,
t_es: "Iceberg 72 — El Minteo (Mint) Gratuito en Web Clonada",
s_es: "Te envían un enlace diciendo que ganaste un coleccionable digital gratis por tiempo limitado.",
q_es: "Al pulsar 'Mint' en esa página falsa, el contrato en realidad ejecuta una transferencia de tus monedas estables y coleccionables valiosos hacia el atacante.",
a_es: "Lee siempre la simulación de balance en tu billetera antes de confirmar; si dice que salen activos en lugar de entrar, cancela de inmediato.",
t_en: "Iceberg 72 — 'Free Mint' on a Cloned Phishing Website",
s_en: "Someone sends you a link claiming you won a free limited-edition digital collectible.",
q_en: "Clicking 'Mint' on that spoofed page actually executes a transfer sweeping your stablecoins and valuable collectibles to the attacker.",
a_en: "Always read your wallet's transaction balance simulation before confirming; if assets leave instead of entering, cancel immediately."
},
{ id: 73, block: 8,
t_es: "Iceberg 73 — La Oferta Privada de Compra de NFT con Enlace Externo",
s_es: "Alguien te escribe diciendo que quiere comprar tu coleccionable por un precio altísimo, pero te pide concretar el trato en un mercado alternativo desconocido.",
q_es: "Una página falsa creada para robar tus permisos de billetera en cuanto intentes listar el artículo allí.",
a_es: "Realiza intercambios únicamente dentro de mercados públicos reconocidos y jamás entres a enlaces privados enviados por compradores desconocidos.",
t_en: "Iceberg 73 — Private NFT Buyout Offer With External Marketplace Link",
s_en: "Someone messages offering a sky-high price for your collectible but asks you to close the deal on an unfamiliar marketplace.",
q_en: "A phishing site built to steal your wallet approvals the moment you try listing the item there.",
a_en: "Trade strictly on recognized public marketplaces and never visit private links sent by unknown buyers."
},
{ id: 74, block: 8,
t_es: "Iceberg 74 — El Voucher o Ticket Airdrop con URL en el Nombre",
s_es: "Recibes un artículo digital en tu billetera cuya imagen dice: 'Canjea tus $1,500 USDT entrando a esta web'.",
q_es: "Publicidad maliciosa enviada masivamente a miles de direcciones públicas para atraer víctimas hacia un drenador de billeteras.",
a_es: "Ignora y oculta cualquier coleccionable o token no solicitado que tenga enlaces web escritos en su imagen o descripción.",
t_en: "Iceberg 74 — Airdrop Voucher NFT With a Phishing URL in Its Image",
s_en: "You receive an unsolicited digital item whose artwork says: 'Redeem your $1,500 USDT by visiting this website'.",
q_en: "Malicious spam airdropped to thousands of public addresses to lure victims onto a wallet drainer.",
a_en: "Ignore and hide any unsolicited collectible or token displaying website links in its artwork or description."
},
{ id: 75, block: 8,
t_es: "Iceberg 75 — El Acceso Beta de Juego con Archivo Descargable (.exe / .zip)",
s_es: "Te invitan a probar un juego nuevo y te piden descargar un instalador ejecutable en tu computadora o teléfono.",
q_es: "Un troyano que roba contraseñas guardadas en tu navegador, cookies de sesión y archivos de billeteras al instante.",
a_es: "Jamás descargues ni ejecutes programas de proyectos cripto anónimos en el mismo dispositivo donde manejas tus billeteras.",
t_en: "Iceberg 75 — Game Beta Invite Requiring a Downloadable (.exe / .zip)",
s_en: "You are invited to test a new game and asked to download an executable installer on your PC or phone.",
q_en: "An infostealer trojan that steals saved browser passwords, session cookies, and wallet files instantly.",
a_en: "Never download or run software from anonymous crypto projects on any device holding your wallets."
},
{ id: 76, block: 8,
t_es: "Iceberg 76 — El Arte Robado y Colecciones Duplicadas",
s_es: "Compras un coleccionable creyendo que pertenece a una serie famosa porque tiene la misma imagen y nombre.",
q_es: "Cualquiera puede subir imágenes repetidas creando contratos falsos sin valor ni verificación.",
a_es: "Comprueba siempre la dirección del contrato oficial de la colección antes de comprar cualquier artículo digital.",
t_en: "Iceberg 76 — Stolen Artwork & Counterfeit Duplicate Collections",
s_en: "You buy a digital collectible thinking it belongs to a famous series because it uses identical art and naming.",
q_en: "Anyone can upload copied artwork under counterfeit contracts with zero value or verification.",
a_en: "Always verify the collection's official smart contract address before purchasing any digital item."
},
{ id: 77, block: 8,
t_es: "Iceberg 77 — El Airdrop que Pide 'Activar tu Billetera' con Saldo Mínimo",
s_es: "Una página te dice que calificaste para recibir 10,000 tokens gratis, pero exige que tengas al menos $100 en moneda nativa o estables en esa billetera para 'validar'.",
q_es: "El contrato drenador solo se activa cuando detecta suficiente saldo para que le valga la pena vaciarte.",
a_es: "Usa siempre una billetera desechable vacía o con apenas unos centavos para probar cualquier reclamo; si exige saldo alto para reclamar algo gratis, es trampa segura.",
t_en: "Iceberg 77 — Airdrop Requiring Minimum Wallet Balance to 'Validate'",
s_en: "A site tells you that you qualify for 10,000 free tokens, but requires holding at least $100 in native coins or stablecoins to 'verify'.",
q_en: "The drainer script only triggers when it detects enough balance to make sweeping your wallet worthwhile.",
a_en: "Always use an empty or penny-funded burner wallet for any claim; if claiming something 'free' requires a high balance, it is a guaranteed trap."
},
{ id: 78, block: 8,
t_es: "Iceberg 78 — La Venta de Nodos o Licencias Virtuales sin Producto",
s_es: "Te venden 'licencias de nodo' por cientos de dólares prometiendo que generarás tokens pasivos durante años.",
q_es: "Recaudación disfrazada sin red funcional real; cuando entregan los tokens meses después, no tienen liquidez ni valor de mercado.",
a_es: "Verifica si la red ya funciona realmente en producción antes de comprar licencias o hardware virtual.",
t_en: "Iceberg 78 — Virtual Node or License Sales With No Working Product",
s_en: "They sell 'node licenses' for hundreds of dollars promising passive token rewards for years.",
q_en: "Disguised fundraising with no working network; when tokens finally arrive months later, they lack liquidity or market value.",
a_en: "Verify whether the network is genuinely live in production before buying virtual licenses or hardware."
},
{ id: 79, block: 8,
t_es: "Iceberg 79 — El Falso Reembolso de Gas (Gas Refund Scam)",
s_es: "Una web te promete devolver todo el dinero que gastaste en comisiones de red durante el último año si conectas tu billetera.",
q_es: "Nadie devuelve comisiones pagadas a los validadores de la red; es solo una excusa para que firmes un permiso malicioso.",
a_es: "Recuerda que el peaje de red (gas) es irrecuperable por diseño en cualquier blockchain.",
t_en: "Iceberg 79 — The Fake 'Gas Fee Refund' Scam",
s_en: "A website promises to refund all network gas fees you spent over the past year if you connect your wallet.",
q_en: "Nobody refunds gas fees already paid to network validators; it is purely bait to get you to sign a malicious approval.",
a_en: "Remember network gas fees are non-refundable by design on every blockchain."
},
{ id: 80, block: 8,
t_es: "Iceberg 80 — La Suscripción Oculta en Contratos de Pago Recurrente",
s_es: "Autorizas un pago pequeño en una aplicación sin notar que el contrato permite cobros automáticos periódicos.",
q_es: "Una autorización abierta que extrae una cantidad fija de tus monedas estables cada mes sin volver a avisarte.",
a_es: "Revisa periódicamente tus permisos activos en un revocador oficial y cancela cualquier autorización que ya no utilices.",
t_en: "Iceberg 80 — Hidden Recurring Pulls in Subscription Contracts",
s_en: "You authorize a small payment on an app without noticing the contract allows periodic automatic pulls.",
q_en: "An open allowance that deducts a fixed amount of your stablecoins every month without prompting you again.",
a_en: "Review active allowances regularly on an official approval revoker and cancel any permission you no longer use."
}
); 
ICEBERGS_DATA.push(
{ id: 81, block: 9,
t_es: "Iceberg 81 — Operar Billeteras en Redes WiFi Públicas",
s_es: "Te conectas al WiFi abierto de un café, hotel o aeropuerto para revisar tus fondos o hacer una transferencia rápida.",
q_es: "En redes públicas sin cifrado confiable, atacantes conectados a la misma red pueden interceptar tráfico o redirigirte hacia páginas clonadas.",
a_es: "Opera tus billeteras únicamente desde tus datos móviles personales o una red privada de total confianza.",
t_en: "Iceberg 81 — Using Crypto Wallets Over Public WiFi Networks",
s_en: "You connect to open café, hotel, or airport WiFi to check balances or send a quick transfer.",
q_en: "On unencrypted public networks, attackers sharing the hotspot can intercept traffic or redirect you to spoofed phishing pages.",
a_en: "Operate wallets strictly over personal cellular data or a trusted private network."
},
{ id: 82, block: 9,
t_es: "Iceberg 82 — Reutilizar la Misma Contraseña en Correo, Exchanges y Redes",
s_es: "Usas la misma clave fácil de recordar para tu correo electrónico, redes sociales y plataformas cripto.",
q_es: "Cuando una página menor sufre una filtración de datos, los atacantes prueban automáticamente ese mismo correo y contraseña en todos los exchanges y correos del mundo.",
a_es: "Usa contraseñas únicas y largas para cada servicio y activa siempre la verificación en dos pasos (2FA) mediante aplicación autenticadora, nunca por SMS.",
t_en: "Iceberg 82 — Reusing Passwords Across Email, Exchanges & Socials",
s_en: "You reuse the same easy-to-remember password for email, social media, and crypto platforms.",
q_en: "When any minor website suffers a data breach, automated bots test that exact email and password across every exchange worldwide.",
a_en: "Use long, unique passwords for every service and enable two-factor authentication (2FA) via an authenticator app—never SMS."
},
{ id: 83, block: 9,
t_es: "Iceberg 83 — El Robo de Chip Telefónico (SIM Swapping)",
s_es: "Tu teléfono pierde señal de repente sin motivo aparente mientras estás en casa.",
q_es: "Alguien duplicó tu línea telefónica engañando a la operadora para recibir tus códigos de seguridad por mensaje de texto (SMS) y restablecer tus contraseñas.",
a_es: "Desactiva la autenticación por SMS en tus cuentas importantes y usa aplicaciones autenticadoras offline o llaves físicas de seguridad.",
t_en: "Iceberg 83 — Mobile SIM Card Hijacking (SIM Swapping)",
s_en: "Your phone suddenly loses cellular signal for no apparent reason while sitting at home.",
q_en: "Attackers ported or cloned your mobile number via carrier social engineering to intercept SMS 2FA codes and reset your passwords.",
a_en: "Disable SMS authentication on critical accounts and switch to offline authenticator apps or hardware security keys."
},
{ id: 84, block: 9,
t_es: "Iceberg 84 — El Correo Electrónico Clonado de 'Actividad Sospechosa'",
s_es: "Recibes un correo con el logo de tu exchange o billetera diciendo: 'Detectamos un inicio de sesión desde otro país; haz clic aquí para cancelar el retiro'.",
q_es: "Un correo falso (phishing) que aprovecha el susto para llevarte a una página clonada donde entregas tu usuario, contraseña y código de seguridad.",
a_es: "Nunca hagas clic en enlaces dentro de correos de alerta; abre tú mismo tu navegador, entra por tu marcador oficial y revisa ahí tu cuenta.",
t_en: "Iceberg 84 — Spoofed 'Suspicious Activity' Phishing Emails",
s_es: "You receive an email bearing your exchange's logo warning: 'Login detected from another country; click here to cancel withdrawal'.",
q_en: "A phishing email exploiting panic to steer you onto a cloned login site that steals your credentials and 2FA code.",
a_en: "Never click links inside security alert emails; open your browser independently, use your official bookmark, and check your account there."
},
{ id: 85, block: 9,
t_es: "Iceberg 85 — Extensiones de Navegador Desconocidas con Permiso de Lectura",
s_es: "Instalas una extensión gratuita para bloquear anuncios, descargar videos o traducir páginas en el mismo navegador donde tienes tu billetera cripto.",
q_es: "Muchas extensiones gratuitas piden permiso para 'leer y modificar datos en todos los sitios web', permitiéndoles espiar tu pantalla o alterar direcciones cuando operas.",
a_es: "Usa un perfil de navegador limpio y exclusivo para tus herramientas cripto, sin extensiones innecesarias.",
t_en: "Iceberg 85 — Unverified Browser Extensions With Site-Reading Access",
s_en: "You install a free ad blocker, video downloader, or translator add-on in the same browser holding your crypto wallet.",
q_en: "Many free extensions request permission to 'read and change all data on all websites', enabling them to spy on screens or swap addresses mid-transaction.",
a_en: "Maintain a clean, dedicated browser profile strictly for crypto tools with zero unnecessary add-ons."
},
{ id: 86, block: 9,
t_es: "Iceberg 86 — Dispositivos con Pantalla Táctil Dañada o Batería Crítica",
s_es: "Intentas confirmar una operación con el teléfono al 2 % de batería o con una pantalla táctil que marca toques fantasmas.",
q_es: "Un apagón repentino o un toque involuntario puede hacerte aprobar montos equivocados, dejar una operación a medias o pulsar 'Confirmar' dos veces.",
a_es: "Opera siempre con buena batería, conexión estable y un dispositivo en buen estado físico.",
t_en: "Iceberg 86 — Devices With Damaged Touchscreens or Critical Battery",
s_en: "You attempt confirming a swap with your phone at 2% battery or a cracked touchscreen registering ghost taps.",
q_en: "A sudden shutdown or unintended tap can cause you to approve wrong amounts, leave operations incomplete, or tap 'Confirm' twice.",
a_en: "Always transact with healthy battery charge, stable internet, and a physically reliable device."
},
{ id: 87, block: 9,
t_es: "Iceberg 87 — Pulsar 'Confirmar' 5 Veces por Impaciencia",
s_es: "Envías una transacción, tarda unos segundos en procesarse y pulsas el botón de confirmar varias veces seguidas pensando que se trabó.",
q_es: "En lugar de acelerar la primera operación, estás enviando cinco compras o envíos distintos al mismo tiempo.",
a_es: "Si una operación tarda, detente y consulta el estado real de tu dirección en el explorador (robin.etherscan.io) antes de volver a tocar nada.",
t_en: "Iceberg 87 — Tapping 'Confirm' 5 Times Out of Impatience",
s_en: "You submit a transaction, it takes a few seconds to confirm, and you tap confirm five times thinking it froze.",
q_en: "Instead of speeding up the first transaction, you broadcast five separate buys or transfers simultaneously.",
a_en: "If a transaction takes a moment, pause and check your address status on the block explorer (robin.etherscan.io) before clicking anything else."
},
{ id: 88, block: 9,
t_es: "Iceberg 88 — Dejar Sesiones Abiertas en Computadoras Compartidas",
s_es: "Revisas tus cuentas en una computadora del trabajo, universidad o cibercafé y solo cierras la pestaña sin cerrar sesión ni borrar datos.",
q_es: "Cualquiera que use ese equipo después puede acceder a tus sesiones activas o historial.",
a_es: "Maneja tus cuentas y billeteras únicamente en tus propios dispositivos personales protegidos con bloqueo biométrico o PIN.",
t_en: "Iceberg 88 — Leaving Active Sessions on Shared Computers",
s_en: "You check accounts on a work, school, or cybercafé PC and simply close the browser tab without logging out.",
q_en: "Anyone using that machine afterward can access your active sessions or cached history.",
a_en: "Manage crypto accounts and wallets strictly on your personal devices secured with biometric lock or PIN."
},
{ id: 89, block: 9,
t_es: "Iceberg 89 — Códigos QR Maliciosos en Carteles o Videos",
s_es: "Escaneas un código QR desde una imagen en redes sociales o un cartel para entrar rápido a una aplicación o promoción.",
q_es: "Un código QR puede esconder enlaces maliciosos o solicitudes directas de permiso hacia tu billetera móvil sin que veas la dirección web antes de abrirla.",
a_es: "Verifica siempre la URL completa que aparece en pantalla antes de abrir cualquier enlace escaneado por QR.",
t_en: "Iceberg 89 — Malicious QR Codes on Posters or Social Videos",
s_en: "You scan a QR code from a social media graphic or flyer to jump quickly into an app or promo.",
q_en: "A QR code can encode phishing links or direct wallet-approval prompts without showing you the full domain beforehand.",
a_en: "Always inspect the full URL preview on screen before opening any QR-scanned link."
},
{ id: 90, block: 9,
t_es: "Iceberg 90 — Perder el Único Papel con tus 12 Palabras por Incendio o Humedad",
s_es: "Escribiste tus 12 palabras en una hoja suelta de cuaderno que se borró con el tiempo, se mojó o se perdió en una mudanza.",
q_es: "Si tu teléfono se rompe o pierdes acceso a la app, sin esas palabras nadie en el mundo puede restaurar tu billetera.",
a_es: "Guarda dos copias físicas en papel resistente (o placa metálica) en dos lugares seguros separados fuera de internet.",
t_en: "Iceberg 90 — Losing Your Only Paper Backup to Water, Fire, or Misplacement",
s_en: "You wrote your 12 words on a loose notebook scrap that faded, got wet, or disappeared during a move.",
q_en: "If your phone breaks or you lose app access, without those words nobody on earth can restore your wallet.",
a_en: "Store two physical backups on durable paper (or stamped metal) in two separate, secure offline locations."
},
{ id: 91, block: 10,
t_es: "Iceberg 91 — Comprar por FOMO en Plena Vela Verde Gigante",
s_es: "Ves que una moneda subió un 400 % hoy y compras desesperado por miedo a quedarte fuera de la subida.",
q_es: "Compras exactamente en el momento en que quienes entraron temprano están tomando ganancias, quedándote atrapado en la cima cuando empieza la caída.",
a_es: "Nunca persigas velas verdes verticales; si ya subió muchísimo sin ti, deja pasar esa oportunidad y espera con paciencia.",
t_en: "Iceberg 91 — FOMO Buying at the Peak of a Giant Green Candle",
s_en: "You see a coin already up 400% today and buy desperately out of fear of missing the pump.",
q_en: "You buy at the exact moment early entrants take profits, trapping yourself at the top right as the dump begins.",
a_en: "Never chase vertical green candles; if a move already happened without you, let it go and wait patiently."
},
{ id: 92, block: 10,
t_es: "Iceberg 92 — Apostar el Dinero de la Renta, Comida o Deudas",
s_es: "Metes dinero que necesitas para vivir este mes esperando duplicarlo rápido en el mercado.",
q_es: "La presión emocional te obligará a tomar malas decisiones y vender en pérdida por pánico en cuanto el mercado baje un 20 %.",
a_es: "Usa exclusivamente centavos o un presupuesto pequeño destinado al aprendizaje cuya pérdida no afecte tu tranquilidad ni tu vida diaria.",
t_en: "Iceberg 92 — Gambling Rent, Grocery, or Debt Money",
s_en: "You put money needed for this month's living expenses into the market hoping to double it quickly.",
q_en: "Emotional pressure forces bad decisions and panic-selling at a loss the instant the chart dips 20%.",
a_en: "Use strictly pennies or a tiny learning budget whose loss cannot affect your peace of mind or daily life."
},
{ id: 93, block: 10,
t_es: "Iceberg 93 — Operar con Apalancamiento (Futuros) sin Experiencia",
s_es: "Multiplicas tu apuesta por 20x o 50x para intentar ganar mucho dinero con poco capital.",
q_es: "Un movimiento normal del 2 % en contra liquida toda tu posición y deja tu saldo en cero en cuestión de segundos.",
a_es: "Opera siempre al contado (Spot), donde eres dueño real de tus activos y un retroceso temporal no borra tu cuenta automáticamente.",
t_en: "Iceberg 93 — Trading High Leverage (Futures) Without Experience",
s_en: "You multiply your position by 20x or 50x trying to make big money from small capital.",
q_en: "A routine 2% price swing against you liquidates your entire position and wipes your balance to zero in seconds.",
a_en: "Stick to Spot trading, where you own the actual asset and a temporary pullback never liquidates your account."
},
{ id: 94, block: 10,
t_es: "Iceberg 94 — El Sesgo de 'Venganza' Tras una Pérdida",
s_es: "Pierdes $20 en una mala operación y entras de inmediato con $100 sin analizar nada para 'recuperar rápido lo perdido'.",
q_es: "Operar con rabia nubla el juicio y suele multiplicar la pérdida inicial en cuestión de minutos.",
a_es: "Cuando tengas una pérdida, apaga la pantalla, sal a caminar y no vuelvas a operar hasta tener la mente fría.",
t_en: "Iceberg 94 — 'Revenge Trading' After Taking a Loss",
s_en: "You lose $20 on a bad trade and immediately jump in with $100 without analysis to 'win it back fast'.",
q_en: "Trading out of anger clouds judgment and routinely multiplies the initial loss within minutes.",
a_en: "Whenever you take a loss, turn off the screen, go for a walk, and do not trade again until calm."
},
{ id: 95, block: 10,
t_es: "Iceberg 95 — Casarse con un Proyecto y Negarse a Ver las Señales",
s_es: "Aunque el equipo incumple fechas, oculta información y la liquidez cae, sigues defendiendo el proyecto por orgullo para no aceptar que te equivocaste.",
q_es: "El apego emocional te impide cortar una pérdida pequeña a tiempo antes de que llegue a cero.",
a_es: "Evalúa siempre los hechos verificables en cadena, no tus deseos ni las promesas de un grupo.",
t_en: "Iceberg 95 — Marrying a Bag & Ignoring Red Flags",
s_en: "Even as deadlines slip, details are hidden, and liquidity drops, you keep defending the project out of pride.",
q_en: "Emotional attachment stops you from cutting a small loss early before it rides all the way to zero.",
a_en: "Always evaluate verifiable on-chain facts rather than wishful thinking or group hype."
},
{ id: 96, block: 10,
t_es: "Iceberg 96 — Confundir Precio Bajo por Unidad con 'Moneda Barata'",
s_es: "Ves un token que cuesta $0.000001 y piensas: 'Si llega a $1 dólar me hago millonario con $10'.",
q_es: "Si existen billones de monedas en circulación, llegar a $1 requeriría más dinero del que existe en toda la economía mundial.",
a_es: "Analiza siempre el suministro total y la liquidez real en lugar de mirar cuántos ceros tiene el precio unitario.",
t_en: "Iceberg 96 — Confusing Low Unit Price With a 'Cheap Coin'",
s_en: "You see a token priced at $0.000001 and think: 'If it reaches $1, my $10 makes me a millionaire'.",
q_en: "When trillions of coins circulate, reaching $1 would require more money than exists in the entire global economy.",
a_en: "Always examine total supply and real liquidity instead of counting zeros in the unit price."
},
{ id: 97, block: 10,
t_es: "Iceberg 97 — Creer que una Marca Famosa Garantiza Ganancias",
s_es: "Una empresa o figura famosa lanza un token o prueba una red pública y asumes que el token subirá sin parar.",
q_es: "Que una empresa pruebe tecnología o lance un coleccionable no te otorga acciones de la compañía ni garantiza que compre el token en el mercado abierto.",
a_es: "Separa el éxito comercial de una marca externa de la mecánica real de oferta y demanda del token.",
t_en: "Iceberg 97 — Assuming a Famous Brand Guarantees Token Gains",
s_en: "A well-known company or celebrity launches a token or tests a chain and you assume the token must go up forever.",
q_en: "A company testing tech or releasing a collectible gives you zero corporate shares and zero guarantee it will buy tokens on the open market.",
a_en: "Separate an external brand's commercial success from a token's actual supply-and-demand mechanics."
},
{ id: 98, block: 10,
t_es: "Iceberg 98 — Promediar a la Baja en un Proyecto Roto (Atrapar Cuchillos)",
s_es: "Un token cae un 80 % y sigues metiendo más dinero diciendo 'ahora está en oferta' sin revisar por qué cayó.",
q_es: "Si la caída se debe a ventas infinitas del equipo o retiro de liquidez, todo dinero nuevo que metas terminará valiendo cero también.",
a_es: "Antes de comprar una caída, audita en el explorador si la liquidez sigue intacta y si el contrato sigue sano.",
t_en: "Iceberg 98 — Averaging Down Into a Broken Project (Catching Falling Knives)",
s_en: "A token plunges 80% and you keep adding money saying 'it is on sale now' without checking why it crashed.",
q_en: "If the drop comes from endless insider dumping or drained liquidity, every fresh dollar added will also go to zero.",
a_en: "Before buying any dip, audit on the explorer whether liquidity remains intact and the contract is healthy."
},
{ id: 99, block: 10,
t_es: "Iceberg 99 — Delegar tu Criterio en Gurús o Grupos Cerrados",
s_es: "Compras o vendes únicamente porque alguien famoso en redes sociales dijo que lo hicieras, sin entender cómo funciona la herramienta.",
q_es: "Si no sabes por qué entraste, tampoco sabrás cuándo salir y siempre dependerás de intereses ajenos.",
a_es: "Aprende a verificar contratos, liquidez y billeteras por ti mismo; tu criterio propio es tu mejor inversión.",
t_en: "Iceberg 99 — Outsourcing Your Judgment to Gurus or Closed Groups",
s_en: "You buy or sell purely because a loud social media personality told you to, without understanding how the tool works.",
q_en: "If you do not know why you entered, you will never know when to exit and will always serve someone else's agenda.",
a_en: "Learn to verify contracts, liquidity, and wallets yourself; your own judgment is your highest-return investment."
},
{ id: 100, block: 10,
t_es: "Iceberg 100 — Operar Cansado, Distraído o con Prisa",
s_es: "Haces transferencias o intercambios de madrugada con sueño, mientras conversas o con prisa por salir.",
q_es: "El 90 % de los errores fatales (copiar mal una dirección, elegir otra red o firmar sin leer) ocurren cuando operas en piloto automático.",
a_es: "Tómate siempre 30 segundos de calma absoluta antes de firmar cualquier transacción: en blockchain no existe el botón de deshacer.",
t_en: "Iceberg 100 — Trading While Tired, Distracted, or Rushed",
s_en: "You send transfers or swaps late at night half-asleep, mid-conversation, or rushing out the door.",
q_en: "90% of fatal mistakes (copying a wrong address, picking the wrong network, or blind-signing) happen on autopilot.",
a_en: "Always take 30 seconds of complete calm before signing any transaction: blockchain has no undo button."
}
);
const icebergsContainer = document.getElementById("icebergs-container");
const searchInput = document.getElementById("iceberg-search");
const resultsCounter = document.getElementById("search-results-count");
let activeBlockFilter = "all";
function renderIcebergs() {
if (!icebergsContainer) return;
const query = (searchInput ? searchInput.value : "").trim().toLowerCase();
icebergsContainer.innerHTML = "";
const filtered = ICEBERGS_DATA.filter((item) => {
const matchesBlock = activeBlockFilter === "all" || String(item.block) === activeBlockFilter;
if (!matchesBlock) return false;
if (!query) return true;
const haystack = (
item.t_es + " " + item.s_es + " " + item.q_es + " " + item.a_es + " " +
item.t_en + " " + item.s_en + " " + item.q_en + " " + item.a_en
).toLowerCase();
return haystack.includes(query);
});
let lastBlock = null;
filtered.forEach((item) => {
if (item.block !== lastBlock) {
lastBlock = item.block;
const banner = document.createElement("div");
banner.className = "block-group-banner";
banner.textContent = currentLang === "es" ? BLOCK_TITLES[item.block].es : BLOCK_TITLES[item.block].en;
icebergsContainer.appendChild(banner);
}
const card = document.createElement("div");
card.className = "accordion-card";
const header = document.createElement("div");
header.className = "accordion-header";
const left = document.createElement("div");
left.className = "accordion-header-left";
left.textContent = "🧊 " + (currentLang === "es" ? item.t_es : item.t_en);
const chev = document.createElement("span");
chev.className = "accordion-chevron";
chev.textContent = "▼";
header.appendChild(left);
header.appendChild(chev);
const body = document.createElement("div");
body.className = "accordion-body";
const inner = document.createElement("div");
inner.className = "accordion-content-inner";
const ul = document.createElement("ul");
ul.className = "iceberg-bullets";
const li1 = document.createElement("li");
li1.innerHTML = currentLang === "es"
? "🌊 Lo que ves en la superficie: " + item.s_es
: "🌊 What you see on the surface: " + item.s_en;
const li2 = document.createElement("li");
li2.innerHTML = currentLang === "es"
? "🧊 ¿Qué es realmente?: " + item.q_es
: "🧊 What it really is: " + item.q_en;
const li3 = document.createElement("li");
li3.innerHTML = currentLang === "es"
? "🛡️ ¿Cómo evitarlo?: " + item.a_es
: "🛡️ How to avoid it: " + item.a_en;
ul.appendChild(li1);
ul.appendChild(li2);
ul.appendChild(li3);
inner.appendChild(ul);
body.appendChild(inner);
card.appendChild(header);
card.appendChild(body);
icebergsContainer.appendChild(card);
header.addEventListener("click", () => {
const isOpen = card.classList.contains("open");
if (isOpen) {
card.classList.remove("open");
body.style.maxHeight = null;
} else {
card.classList.add("open");
body.style.maxHeight = body.scrollHeight + "px";
}
});
});
if (resultsCounter) {
resultsCounter.textContent = currentLang === "es"
? "Mostrando " + filtered.length + " de 100 casos comprobados"
: "Showing " + filtered.length + " of 100 verified cases";
}
}
if (searchInput) {
searchInput.addEventListener("input", renderIcebergs);
}
document.querySelectorAll(".filter-chip-btn").forEach((chip) => {
chip.addEventListener("click", () => {
document.querySelectorAll(".filter-chip-btn").forEach((c) => c.classList.remove("active"));
chip.classList.add("active");
activeBlockFilter = chip.getAttribute("data-block") || "all";
renderIcebergs();
});
});
const langSwitcher = document.getElementById("lang-switcher");
const langLabel = document.getElementById("lang-label");
const translationBanner = document.getElementById("translation-notice");
function applyLanguage(lang) {
document.documentElement.lang = lang;
if (langLabel) langLabel.textContent = lang.toUpperCase();
if (translationBanner) {
if (lang === "en") {
translationBanner.classList.add("visible");
} else {
translationBanner.classList.remove("visible");
}
}
document.querySelectorAll("[data-translate]").forEach((el) => {
const txt = el.getAttribute("data-" + lang);
if (txt) {
if (txt.includes("") || txt.includes("
")) {
el.innerHTML = txt;
} else {
el.textContent = txt;
}
}
});
document.querySelectorAll("[data-placeholder-es]").forEach((inp) => {
const ph = inp.getAttribute("data-placeholder-" + lang);
if (ph) inp.setAttribute("placeholder", ph);
});
renderIcebergs();
document.querySelectorAll(".accordion-card.open .accordion-body").forEach((openBody) => {
openBody.style.maxHeight = openBody.scrollHeight + "px";
});
}
applyLanguage(currentLang);
if (langSwitcher) {
langSwitcher.addEventListener("click", () => {
currentLang = currentLang === "es" ? "en" : "es";
localStorage.setItem("tp_lang", currentLang);
applyLanguage(currentLang);
});
}
});
