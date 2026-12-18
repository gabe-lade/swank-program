---
layout: data-insight
sitemap: false
title: "45Z and Ohio Corn"
permalink: /data/insights/45z-ohio-corn/
description: "What low-carbon corn practices are worth to Ohio ethanol plants under the federal 45Z clean fuel credit, county by county."
eyebrow: "Interactive map"
topic: "Agriculture"
subtitle: "What low-carbon corn practices are worth to Ohio ethanol plants under the federal 45Z credit, county by county, and where plants may compete for documented bushels."
updated: "December 18, 2026"
authors:
  - name: "Gabriel E. Lade"
    url: "https://gabe-lade.github.io/"
  - name: "Zoey Zhao"
    url: "https://yuzhao66.github.io"
intro:
  - "The federal 45Z credit pays an ethanol plant more for fuel with a lower carbon score, and new USDA rules let the plant count how its corn was grown, if the grower keeps the records to prove it. This page asks what that means for Ohio corn growers: what your corn may be worth to a plant, whether plants near you are likely to want it, and whether a premium would cover the paperwork."
  - "<strong>The county value map (section 2) estimates the tax credit your corn could earn a plant, not a price.</strong> What you are paid will be whatever share a plant offers; section 4 helps you weigh an offer against the cost of the paperwork. As of December 18, 2026, no Ohio plant had published premium terms. This is a draft, pending Treasury's final 45Z rule; carbon scores match USDA's Excel calculator in 30 test cases, and plant positions are our estimates from public filings (sources at the end)."
blocks:
  - type: guide
    id: "start-here"
    heading: "Start here: pick your question"
    items:
      - id: "what-is-45z"
        label: "What is 45Z?"
        text: "The credit in plain language: who earns it, why your corn matters, and how long it lasts."
      - id: "corn-worth"
        label: "What is my corn worth?"
        text: "How your practices set your corn's carbon score, and what a documented bushel is worth to a plant in your county."
      - id: "plants-near-me"
        label: "Will plants near me want my corn?"
        text: "Where nearby plants may run short of documented corn and more than one company buys, with your own no-till assumption."
      - id: "ask-your-buyer"
        label: "What do I ask, and what's the paperwork?"
        text: "Questions for your buyer, a break-even calculator, programs at plants elsewhere, and a real grower form."
      - id: "plants"
        label: "Policy details"
        text: "How plants earn the credit in steps, where each plant likely stands, and how much corn a step takes."
      - id: "questions"
        label: "Questions growers ask"
        text: "Combining 45Z with other programs, no-till beans with tilled corn, selling through an elevator, and more."
  - type: heading
    id: "what-is-45z"
    text: "1 &middot; What is 45Z?"
  - type: labelledBullets
    items:
      - label: "A tax credit for cleaner fuel."
        text: "45Z is a federal tax credit for clean fuel made in the U.S. and sold through 2029. It goes to the fuel maker, here the ethanol plant, for each gallon: the lower the fuel's carbon score, the larger the credit, up to $1.09 a gallon in 2026."
      - label: "Your corn is part of the plant's score."
        text: "A plant's carbon score (buyers may call it CI, for carbon intensity) counts the greenhouse gas from growing its corn as well as from running the plant. Corn without records counts at a USDA default. Under USDA's 2026 rules, a plant can use a lower score for corn grown with less nitrogen per bushel, no-till, or a cover crop, if the grower documents it."
      - label: "The plant earns the credit; you get what it shares."
        text: "Growers benefit only if a plant, or the elevator that supplies it, pays extra for documented corn. Section 4 shows what programs at plants in other states pay."
      - label: "Plants earn in steps."
        text: "Each time a plant's score drops another 5 points, it earns about 11&cent; more a gallon; in between, nothing changes. We call each 5 points a step. So documented corn is worth most to a plant close to its next step, and little to one that isn't (<a href=\"#plants\">section 5</a>)."
      - label: "It takes records."
        text: "Practices count only with a nutrient budget written before any fertilizer or manure goes on, and records kept five years. The IRS waives the before-application timing only for fuel made in 2025 and 2026. Much of the 2026 crop will become 2027 fuel, which has no waiver, so ask your buyer how they will treat it. For the 2027 crop, the budget has to be written before its first fertilizer or manure, including any phosphorus and potassium (P, K) or manure going on in fall 2026. Tilled corn is scored as tilled, and no-till corn counts only if you commit to no-till on every crop in the rotation at least 4 years in 5, a commitment that runs past 2029."
      - label: "It ends in 2029."
        text: "The credit covers fuel sold through December 31, 2029, unless Congress extends it."
  - type: heading
    id: "corn-worth"
    text: "2 &middot; What is my corn worth?"
  - type: para
    text: "USDA's calculator scores your corn from how it was grown: <strong>nitrogen per bushel harvested</strong> (the biggest factor), tillage, cover crops, manure, nitrification inhibitors, and your area's soil and climate. The further a bushel's score falls below USDA's default for undocumented corn, the more it is worth to a plant: at today's credit, about 29&cent; for each kilogram of greenhouse gas (CO2e) the bushel cuts, on average; a plant actually gains only when enough such corn moves it across a step. <strong>Start with your own fields.</strong> Ohio Corn &amp; Wheat's free calculator scores a field from your own numbers, and your numbers matter more than your county's. <strong><a href=\"https://ohiocornandwheat.org/about-us/corn-marketing-program/#45z-calculator\">Open the OCW 45Z calculator &rarr;</a></strong> The map gives county figures to compare with."
  - type: map
    id: "county-map"
    heading: "2a &middot; What it's worth in your county"
    desc: "Find your county to see every practice side by side and the plants within 50 miles (50 miles is our assumption, not a USDA rule). Change the nitrogen assumption to see how much your own nitrogen use matters. These values don't depend on how many of your neighbors no-till. Whether those plants may want your corn is <a href=\"#plants-near-me\">section 3</a>."
    file: "County map: what documented corn is worth"
    embed: "/assets/data-insights/45z-ohio-corn/county_values.html"
    frame_id: "zc-frame"
    autoresize: true
    title: "Interactive map of the 45Z credit value of documented low-carbon corn to Ohio ethanol plants, by county"
  - type: more
    id: "how-to-read"
    summary: "More on these numbers"
    hint: "nitrogen, records, and why they differ from the OCW calculator"
  - type: labelledBullets
    items:
      - label: "It's the plant's value, not your price."
        text: "Each figure is the 45Z credit a plant would earn from a bushel's lower carbon score if it passed all of it through. What you're offered depends on the plant, competing buyers, and the cost of paperwork. Expect a fraction."
      - label: "Your nitrogen matters most."
        text: "Your carbon score is driven by nitrogen per bushel harvested. At the same practice, each 0.1 lb less N per bushel is worth about 10&cent; more per bushel to a plant."
      - label: "What the records involve."
        text: "A nutrient budget is a written plan of the N, P, and K you'll apply against crop need, made before any fertilizer or manure goes on. The corn has to reach the plant through a documented supply chain. Who checks the records, and who pays for that, depends on the plant. Section 4c shows a real grower form."
      - label: "Why this can differ from the OCW calculator."
        text: "OCW shows how much a practice lowers your score compared with conventional farming at your own nitrogen rate. This page compares documented corn with USDA's default score, which a plant must use for corn without records. Both are right; they answer different questions. The gap is the value of documenting your nitrogen use: about 10&cent; a bushel at 0.95 lb of N per bushel harvested, a few cents at the map's default of 180 lb an acre, and nothing in lower-yield counties where that rate puts N per bushel above the default's."
  - type: more_end
  - type: heading
    id: "plants-near-me"
    text: "3 &middot; Will plants near me want my corn?"
  - type: para
    text: "A plant has the most reason to pay for documented corn when it needs more of it to reach its next step and other companies compete for the same bushels. No plant publishes how close it is to its next step, so the map shows where conditions look favorable, not what anyone will pay. <strong>What plants have said.</strong> As of December 18, 2026, we found no premium terms posted by any Ohio plant or by the Indiana plants near the state line. POET says it is &ldquo;committed to creating and sharing value with farmers who participate in our low-carbon grain programs&rdquo; but posts no terms or sign-up (<a href=\"https://poet.com/campaigns/45z\">POET's 45Z page</a>). Growers tell us at least one Ohio plant has held a 45Z information meeting, and programs may be shared in person before they are posted, so ask your buyer (<a href=\"#ask-your-buyer\">section 4</a>)."
  - type: map
    id: "plant-premium-map"
    heading: "3a &middot; Will plants compete for documented corn near you?"
    desc: "Darkest counties have two things going for growers: the plants near them would run short of documented corn for a full step (half a step with <em>Halfway</em> selected) if only half of the qualifying corn were documented, and more than one company buys corn there. Two switches set what nobody knows for sure: how close plants are to their next step, and how much corn is no-tilled year after year. USDA's Census counts no-till on all cropland, not by crop, so our starting assumption (not a measurement) is about 1 in 4 corn acres. If corn around you is rarely no-tilled even where beans are, pick a lower setting: plants then run shorter, which gives them more reason to pay for yours. The switches don't change what your own bushel is worth (section 2). Hover a county for its buyers. This is not a prediction of what any plant will pay."
    file: "Where plants may pay extra"
    embed: "/assets/data-insights/45z-ohio-corn/plant_premium_map.html"
    frame_id: "zm-frame"
    autoresize: true
    title: "Map of Ohio counties shaded by whether nearby ethanol plants may be short of documented corn and whether more than one company buys there, with switches for the plants' distance to their next step and the share of corn no-tilled"
  - type: para
    text: "<strong>The short answer:</strong> at our starting no-till assumption, if half of qualifying growers documented, nearby corn would cover a full step at no Ohio plant; with corn no-tilled on 1 in 20 acres, not even if all did. So where plants need documented corn, there is likely too little of it, and competing plants have reason to pay. The chart behind the map shows each plant."
  - type: more
    id: "supply-detail"
    summary: "Behind the map: is there enough qualifying corn near each plant?"
    hint: "plant-by-plant chart, with your own no-till assumption"
  - type: map
    id: "plant-need-supply"
    heading: "3b &middot; Is there enough qualifying corn nearby, if growers document it?"
    desc: "A full step takes documented no-till corn equal to 43&ndash;63% of what a plant buys (section 5a; each row's label gives the bushels). Each bar sets the qualifying corn near a plant against that, counted by the carbon it cuts: the solid line is a full 5-point step, the dashed line what a plant halfway to its next step needs. The dark part of each bar assumes half of the qualifying corn within 50 miles is documented, the whole bar all of it. Where 50-mile circles overlap, the corn there is split among those plants by size. The chart assumes the corn reaches the plant ahead of feed, export and other buyers (not modeled) and that no plant can use more than it buys in a year. Reduced till isn't counted. The corn is corn for grain (not silage) in the 2022 Census of Agriculture. <strong>The no-till assumption matters most, and you can change it.</strong> The Census counts no-till and cover crops across all cropland, not by crop, and corn is no-tilled less often than soybeans; 45Z also counts no-till only where every crop is no-tilled 4 years in 5. So by default we assume each county's corn is no-tilled at half its all-cropland rate, about 1 in 4 corn acres in Ohio: our assumption, not a measurement. The switch above the chart sets 1 in 20, 1 in 8, or 1 in 3 instead. Cover crops are at the all-cropland rate; open <em>What if</em> under the chart to add more."
    file: "Need vs. supply, by plant"
    embed: "/assets/data-insights/45z-ohio-corn/plant_need_supply.html"
    frame_id: "zs-frame"
    autoresize: true
    title: "Chart comparing the documented no-till corn each ethanol plant would need for one 45Z step with the qualifying corn within 50 miles, with a switch for how much corn is no-tilled"
  - type: para
    text: "<strong>Whether there is enough depends on how much corn is really no-tilled and how many growers keep the records 45Z requires; we know neither well.</strong> With corn no-tilled on about 1 in 4 acres (our default), if every qualifying grower documented, nearby corn would cover a full step at five of the seven Ohio plants (not Marion or Greenville); if half did, it would cover a full step at none, though it would close a half-step gap at five of the seven. (The chart's own summary counts all ten plants, including the three in Indiana, which reach a full step only at 1 in 3.) At 1 in 8 acres, full documentation would cover a full step at no Ohio plant, though it would close a half-step gap at all seven. At 1 in 20 acres, as some growers report in their areas, even full documentation would cover only about a third to a half of a full step. At 1 in 3, full documentation would cover a full step everywhere. A cover crop adds supply on any field: it cuts about as much carbon on no-till as on tilled ground. At the default no-till setting, raising the share of no-till corn with a cover crop from about 1 in 12 to 1 in 4 (about 1.6 times the cover-crop acres the Census counts) would raise supply by 6&ndash;11%. The 50-mile circles around Leipsic, Fostoria, Lima and Marion overlap, so they draw on the same corn; so do Greenville, Union City and Portland."
  - type: more_end
  - type: heading
    id: "ask-your-buyer"
    text: "4 &middot; What to ask, and what the paperwork looks like"
  - type: para
    text: "Call the grain desk at the plants near you, or your elevator, and ask: <em>\"Are you paying anything extra for 45Z-documented corn? Which practices, what records, and who pays for verification?\"</em> Get any offer in writing before changing practices, and read its conditions: some programs pay only if the plant reaches its next step, and some pay a year or more after delivery. For lenders: count it only as contract income under a signed contract, net of its conditions and costs, and only through 2029."
  - type: map
    id: "breakeven"
    heading: "4a &middot; Will a premium cover the paperwork?"
    desc: "Before you call, know the smallest premium that covers your paperwork. The fixed part of documenting (records, a signed attestation that they are true, audit risk) costs about the same whether you farm 200 acres or 2,000, so it takes a bigger share of a small farm's premium. Pick your county, the practice you already use, and your acres to see your corn's credit value to a plant, what the records would cost you per bushel, and the break-even premium. Then slide in an offer to see your net after paperwork. If you'd have to haul farther than you do now to reach a plant, or an elevator that ships to one, enter the extra miles; the card counts that hauling too (not basis or payment delays). Open <em>Use your own numbers</em> to enter your field's score from the OCW calculator or your own costs. It covers practices you already use; switching to no-till or planting cover crops costs more."
    file: "Break-even card"
    embed: "/assets/data-insights/45z-ohio-corn/breakeven_card.html"
    frame_id: "zb-frame"
    autoresize: true
    title: "Calculator comparing the 45Z value of a farm's documented corn with the cost of documenting it, and the net from a premium offer"
  - type: map
    id: "offers"
    heading: "4b &middot; What published programs look like"
    desc: "No Ohio ethanol plant has published premium terms yet. These programs at plants in other states show what programs can look like: most pay by your field's score in bands, one only if the plant reaches its next step, and some help pay for the paperwork. Each links to the company's own page or document."
    file: "Published programs"
    embed: "/assets/data-insights/45z-ohio-corn/offers_table.html"
    frame_id: "zo-frame"
    autoresize: true
    title: "Table of published 45Z grower premium programs at ethanol plants outside Ohio, with links to each company's terms"
  - type: heading
    id: "paperwork"
    text: "4c &middot; What the paperwork looks like"
  - type: para
    text: "<strong><a href=\"https://eliteoctane.net/wp-content/uploads/2026/10/Elite-Octane-Blank-Report.pdf.pdf\">See a real 4-page grower form</a></strong> (Elite Octane, Atlantic, Iowa). You score each field with USDA's calculator (and print USDA's tillage worksheet if you claim reduced or no-till), then enter the bushels harvested, the bushels allocated to the plant, and their carbon score. Then you initial, under penalty of perjury, each statement that applies to you; the form lists 60, many only for a practice you claim. Among them:"
  - type: labelledBullets
    items:
      - label: "Nutrient budget first."
        text: "You wrote one before applying nutrients, from soil tests no more than two years old or the advice of an unrelated agricultural expert."
      - label: "Five years of records."
        text: "Fertilizer receipts, application dates and rates, planting dates, acres, yields, and the crop-insurance yield you used."
      - label: "No-till commitment."
        text: "If you claim no-till, you'll keep every crop in the rotation no-till at least 4 years in 5."
      - label: "No double selling."
        text: "You won't sell the same carbon benefit into more than one market."
      - label: "Audits."
        text: "You'll take part in an audit if selected. Ohio plants' forms may differ, but USDA's rules set most of what they must ask."
  - type: heading
    id: "plants"
    text: "5 &middot; Policy details: how plants earn the credit"
  - type: para
    text: "Most plants near you are probably already earning some 45Z credit (for Coshocton there is no public evidence, and Leipsic may not be yet), and each could earn more with enough documented corn. None says publicly how close it is to its next step, so the only way to learn what, if anything, your corn is worth to a plant is to ask its grain desk (section 4). What follows is how the steps work and what the public record shows about each plant. Three Indiana plants just across the line (Union City, Portland and Bluffton) are included because a quarter to nearly half of the corn grown within 50 miles of them is Ohio corn."
  - type: more
    id: "steps-detail"
    summary: "What a step is, and how much corn moves a plant across one"
    hint: "interactive staircase and a worked example"
  - type: map
    id: "step-explainer"
    heading: "5a &middot; What a step is, and how much corn moves a plant across one"
    desc: "The credit is $1.09 a gallon times (50 &minus; the plant's score) &divide; 50, but the law rounds that fraction to the nearest tenth, so the credit moves only in steps: a plant has to get its score below 47.5 to earn the first step (about 11&cent; a gallon), below 42.5 for the second, and so on. Pick a plant and a starting score, then slide how much of its corn is documented no-till and watch where it lands. The green marks under the slider show what the plant's share of the qualifying corn nearby could do if half, or all, of it were documented, before feed, export and other buyers take any, with corn no-tilled on about 1 in 4 acres (the default; it doesn't follow the switch in section 3); section 3b compares that for every plant. The starting score is a what-if; no plant publishes its own."
    file: "What a step is"
    embed: "/assets/data-insights/45z-ohio-corn/step_explainer.html"
    frame_id: "zx-frame"
    autoresize: true
    title: "Interactive staircase of the 45Z credit per gallon against a plant's carbon score, showing how much documented no-till corn moves a chosen plant across a step"
  - type: labelledBullets
    items:
      - label: "A plant's score is an average over all its corn."
        text: "Every bushel a plant grinds counts toward one score for all its fuel, and corn without records counts at USDA's default. A documented no-till bushel in western Ohio scores about 2.3&ndash;2.6 kg of CO2e below the default, so each percent of a plant's corn that is documented no-till lowers its score by about a tenth of a point. A full 5-point step takes documented no-till corn equal to 43&ndash;49% of what a plant uses (63% around Coshocton, where no-till cuts less). A plant halfway through a step needs half that."
      - label: "Worked example: Marion."
        text: "POET Marion is rated at about 162 million gallons a year, which takes about 56 million bushels. Moving one full step would take about 27.5 million bushels of documented no-till corn a year, 49% of its corn, or roughly 150,000 acres. That step is worth about $17.7 million a year to the plant. If it sat 1 point from its next step, a fifth of that corn would do."
      - label: "Why plants sit on different steps."
        text: "Most of a plant's score comes from the plant, not the corn: how much natural gas and electricity it burns per gallon, whether it dries its distillers grains (which takes a lot of gas) or sells them wet, how many gallons it gets per bushel, whether it extracts corn oil, and whether it captures CO2. Two plants buying the same corn can be a step or two apart. The same share of a plant's corn documented moves any plant by about the same amount; what differs is how far each one is from its next step, and that isn't public."
  - type: more_end
  - type: more
    id: "positions-detail"
    summary: "Where each plant likely stands"
    hint: "our reading of the public evidence, plant by plant, and what carbon capture changes"
  - type: map
    id: "plant-positions"
    heading: "5b &middot; Where each plant likely stands"
    desc: "Each bar is our judgment of the range of steps that indirect public evidence suggests, not a measured score; a faded end means the plant may be further along than the bar shows. Tap or hover a bar for the evidence, or open the table under the chart. Nobody outside a plant knows its exact score, so confidence is low, at best moderate, everywhere."
    file: "Where each plant likely stands"
    embed: "/assets/data-insights/45z-ohio-corn/plant_positions.html"
    frame_id: "zp-frame"
    autoresize: true
    title: "Chart of where each Ohio ethanol plant, and three nearby Indiana plants, likely stands on the 45Z carbon-score steps, from public evidence"
  - type: labelledBullets
    items:
      - label: "Every step is worth the same."
        text: "About 11&cent; a gallon, or 32&cent; to the plant on every bushel it buys: $5.5 million a year at the smallest Ohio plant and $17.7 million at the largest. So what decides how much a plant wants documented corn is not which step it is on but its distance to the next step."
      - label: "Not yet earning the credit."
        text: "Documented corn earns the plant nothing unless it, together with cheaper changes the plant can make itself, pushes the score under the 47.5 line. A plant close to the line has the strongest reason to shop; one well above it, with no project under way, has little."
      - label: "Already earning one to three steps."
        text: "The plant already banks the credit, and documented corn is about the next step. A plant 1 point from its next step needs about a fifth as much documented corn as a plant 5 points away. Each bushel is worth more to it. But it won't pay more than its cheapest other fix would cost."
      - label: "Across a line, then nothing."
        text: "A plant has reason to buy enough documented corn to finish a step, plus a cushion; bushels beyond that add nothing to its credit until it aims for the next step. That is why the values on this page are averages at the credit rate, not prices: a plant may pay more for the few bushels that finish a short gap and little for bushels that finish no step."
      - label: "Storing CO2."
        text: "A plant that captures and stores its CO2 can claim the 45Q credit or stay in 45Z with a much lower score, not both. Through 2029, staying in 45Z likely pays more per gallon (about three times as much, by our rough arithmetic). But capturing a plant's fermentation CO2 alone cuts its score by about 38 points, which takes a typical plant near the bottom of the scale, where the credit is at or close to its maximum. So once capture runs, documented corn can add a step or two at most, and a plant may not want it at all if it switches to 45Q. Marion has announced a storage project and a Leipsic project has been reported; neither is operating. Union City, Indiana, is reported to have a final permit for a storage well, also not yet operating."
  - type: more_end
  - type: heading
    id: "questions"
    text: "6 &middot; Questions growers ask"
  - type: labelledBullets
    collapsible: true
    items:
      - label: "Can I combine 45Z with other carbon or conservation programs?"
        text: "Often, but not the same carbon benefit twice. Growers in a 45Z program attest that they &ldquo;will not double sell CI information, attributes, or GHG benefits associated with the reduced-CI crop into more than one market&rdquo; (7 CFR 2100.031(e)(4)(v)), and anyone also in another sustainability certification program must give its records to the third-party verifier, who checks that the same benefit isn't claimed twice. <strong>Cost-share programs</strong> that pay for a practice, such as NRCS EQIP and CSP, don't buy the carbon benefit, and USDA said in its final rule that growers in them can still take part. We read Ohio's H2Ohio the same way, but USDA hasn't addressed it; check your contract. <strong>A carbon-credit contract</strong>, or a food or grain company's program that claims the same field's carbon reduction, is more likely to conflict, and some company programs exclude growers enrolled in other private programs. Before signing either, ask both buyers whether they claim the field's carbon benefit. This is not legal or tax advice."
      - label: "Is any plant paying a premium yet?"
        text: "We haven't found published offers from Ohio plants as of December 18, 2026. Programs may be offered privately or through elevators, so ask your buyer. Plants elsewhere show what these programs look like. <a href=\"https://marquisinc.com/45z/\">Marquis</a> (Hennepin, Illinois) <a href=\"https://marquisinc.com/2026/10/29/over-10-million-to-area-farmers-marquis-delivers-first-45z-payments/\">announced more than $10 million for 350 farmers</a>, to be paid November 2, 2026, on a table that pays 3 to 55&cent; a bushel. Green Plains' <a href=\"https://gpreinc.com/wp-content/uploads/2026/10/Farm-Forward-One-Pager-1.pdf\">Farm Forward</a> (Nebraska) pays 5 to 25&cent; a bushel in five bands by field score. <a href=\"https://absenergy.org/grain/wp-content/uploads/2026/09/45Z-2027-Corn-Crop-Program.pdf\">Absolute Energy</a> (Iowa) pays 5 to 50&cent; for its 2027 crop, but only if the plant reaches its next credit step, and helps pay for growers' nutrient budgets. For corn scoring like a typical documented Ohio no-till field (about 3,800 g CO2e a bushel), these schedules pay roughly 15 to 25&cent; a bushel, about a quarter to two-fifths of its value to the plant. Section 4b lists these programs side by side."
      - label: "Which crop year counts, and how long does this last?"
        text: "The credit applies to fuel sold through December 31, 2029, and the dollar amount is adjusted for inflation each year. The year that matters is the year the fuel is made, not the year the corn is grown: corn harvested in fall 2026 mostly becomes 2027 fuel. The IRS waives the rule that the nutrient budget come before any fertilizer or manure only for fuel made in 2025 and 2026, so 2026 corn that becomes 2027 fuel isn't covered by the waiver; ask your buyer how they will handle it. For the 2027 crop, write the budget before the first application, including any P, K or manure applied in fall 2026."
      - label: "I no-till my beans but till before corn. Does my corn count as no-till?"
        text: "No. Corn you tilled is scored as tilled. And corn you do no-till counts only if you commit to keeping every crop in the rotation no-till at least 4 years in 5, so no-till corn after tilled beans doesn't qualify either. Corn on those fields can still count for documented nitrogen use or a cover crop. This is also why we assume less corn is no-tilled than the Census's all-crop figure, and why you can set it lower (<a href=\"#plants-near-me\">section 3</a>)."
      - label: "I sell to an elevator, not a plant. Does my corn count?"
        text: "It can, if your records travel with the grain through the elevator to the plant. Ask your elevator whether it takes part in a plant's low-carbon program."
      - label: "Do all plants want low-carbon corn?"
        text: "Not necessarily. A plant that captures and stores carbon may claim a different federal credit (45Q) instead of 45Z, and then low-carbon corn wouldn't change its credit, though through 2029 staying in 45Z likely pays more. Even in 45Z, capture alone may take a plant close to the credit's maximum, leaving little for documented corn to add. A plant that is far from its next step may also not pay much. See section 5."
      - label: "I use manure or a nitrogen inhibitor. Is that included?"
        text: "Not on this page. Both change your score; the OCW calculator includes them, so use it for your fields."
      - label: "What about soybeans?"
        text: "This page covers corn sold to ethanol plants. Soybean oil used for biodiesel and renewable diesel can also earn 45Z, but that runs through crushers and fuel makers mostly outside Ohio."
      - label: "For lenders: should this go into cash-flow projections?"
        text: "Only as contract income under a signed contract, net of its conditions and costs, and only through 2029. The values here are what a plant could earn, not what a grower will receive."
use_cite:
  heading: "Use &amp; cite this tool"
  rows:
    - label: "Best for:"
      text: "Ohio corn growers, Extension educators, ag lenders, and reporters asking what documented low-carbon practices are worth to nearby ethanol plants."
    - label: "How to use it:"
      text: "Start with the question cards at the top, and open the gray boxes for detail. Find your county on the map, pick a practice and your nitrogen rate, and read the county map's values as the plant's estimated credit, not a price. If corn near you is rarely no-tilled, set that in section 3. We estimated each plant's position from public filings; plants don't report it."
    - label: "Share:"
      text: "The page address updates as you choose a county and view, so you can copy it to share that view."
citation: "Lade, Gabriel E., and Zoey Zhao. \"45Z and Ohio Corn.\" C. William Swank Program in Rural-Urban Policy, The Ohio State University, 2026."
related:
  heading: "Read more"
  items:
    - label: "Ohio Corn &amp; Wheat 45Z calculator"
      url: "https://ohiocornandwheat.org/about-us/corn-marketing-program/#45z-calculator"
      note: "(score your own fields)"
    - label: "\"45Z: Carbon pricing comes to corn\" (Matt Gammans, Substack)"
      url: "https://mattgammans.substack.com/p/45z-carbon-pricing-comes-to-corn"
    - label: "\"45Z: Meditations on mass balance accounting\" (Matt Gammans, Substack)"
      url: "https://mattgammans.substack.com/p/45z-meditations-on-mass-balance-accounting"
    - label: "\"45Z: Cliff jumping\" (Matt Gammans, Substack)"
      url: "https://mattgammans.substack.com/p/45z-cliff-jumping"
    - label: "\"45Z: How will refineries decarbonize?\" (Matt Gammans, Substack)"
      url: "https://mattgammans.substack.com/p/45z-how-will-refineries-decarbonize"
      note: "(what a plant's own options cost per point)"
sources:
  - "Carbon scores: USDA Feedstock Carbon Intensity Calculator (FD-CIC v1.2, September 2026), for each county's soil and climate region (USDA MLRA), with 2022 Census of Agriculture county corn yields and no manure or nitrification inhibitor. Nitrogen scenarios: 150, 180 (default), and 210 lb per acre, or 0.8 and 0.95 lb per bushel of county yield."
  - "Value: the difference from the default score the plant's model (DOE 45ZCF-GREET) gives undocumented corn, 6,040.6 g CO2e per bushel (the OCW calculator's \"% below default\" uses USDA's slightly lower national average, 6,019.5) at the 2026 credit of $1.09 per gallon (IRS Notice 2026-41), assuming the reduction passes fully into the fuel's score as in DOE's 45ZCF-GREET model (September 2026 manual). Field scores at or above the default are shown as no value, since a plant would not use them."
  - "Documentation and practice rules: USDA, Technical Guidelines for the Production of Regenerative Agricultural Biofuel Feedstocks, 7 CFR Part 2100 (91 FR 39334, June 29, 2026), including the producer attestation in &sect;2100.031(e) (no double selling, and no-till on all crops in the rotation 4 of every 5 years) and the verifier's check against multiple claiming in &sect;2100.040(g); IRS Notice 2026-53. Example grower form: Elite Octane, Biofuel Feedstock Report (blank, October 2026), read December 18, 2026."
  - "What plants have said (section 3): company pages read December 18, 2026, including <a href=\"https://poet.com/campaigns/45z\">POET's 45Z page</a>. We checked the public sites of the Ohio plants, the Indiana plants near the line, and their owners for posted grower programs and found none with terms."
  - "Break-even card (4a): value per bushel as above, or from the grower's own Absolute CI from the OCW calculator, (6,040.6 &minus; score) g &divide; 1,000 &times; $0.286 per kg. Documentation cost = a fixed cost per farm a year &divide; documented bushels delivered + a cost per bushel. USDA's final rule estimates $340&ndash;410 a farm a year for records, carbon-score quantification and attestation and $540 if the farm is audited (91 FR 39334, Table 2). Our assumed scenarios, in 2024 dollars: low $350 + 0.5&cent;, middle $500 + 2&cent; (adds expected audit cost and learning time), high $2,500 + 5&cent; (a first year in which the farm buys a nutrient plan, about $2,400 at Ohio NRCS's 2024 EQIP payment rate for nutrient-management design, and hires help; later years cost less). The per-bushel part covers extra soil tests (OSU Ohio Farm Custom Rates 2024) and any platform or aggregator fee, and applies to every documented bushel whether or not it goes to the plant. Extra hauling is counted only if you enter extra miles (0.75&cent; a bushel a mile, one way, by default, from OSU's 2024 Ohio custom rates). Switching costs for new practices, basis and payment delays are not included."
  - "Published programs (4b): each program's terms as read at the company's or co-op's own page or document on the date shown; we list no third-party summaries, and leave out programs whose terms we could not read at the source."
  - "Will plants compete? (3a) asks two questions. First, would plants within 50 miles fall short of a full 5-point step from nearby documented corn? This assumes half of the qualifying corn is documented and delivered to an ethanol plant (up to what each plant buys), corn is no-tilled at half the all-cropland rate in the 2022 Census (a tenth, a quarter or three quarters with the switch), and 0.95 lb of nitrogen per bushel. Second, does more than one company buy there? Plants owned by the same company count as one buyer. Plants' own carbon scores aren't public, so the test uses a full 5-point step, or half of one with the switch. Other buyers (feed, export) are not modeled. An illustration, not a forecast."
  - "Plants: EPA Facility Registry Service locations; nameplate capacity from <a href=\"https://www.eia.gov/petroleum/ethanolcapacity/\">EIA, U.S. Fuel Ethanol Plant Production Capacity</a> (as of January 1, 2025). Indiana and Michigan plants within 100 miles of Ohio count as competing buyers; the three Indiana plants whose 50-mile circles take at least a tenth of their corn from Ohio (Union City, Portland, Bluffton) appear in sections 3 and 5 alongside the Ohio plants. Corn intake at 2.9 gallons per bushel; one step = $1.09 &times; 0.1 per gallon &times; capacity."
  - "Steps (5a): 26 U.S.C. &sect;45Z(b) rounds the emissions factor (50 &minus; score) &divide; 50 to the nearest 0.1, so the credit moves in 5-point steps of the score. A documented bushel's cut moves the plant's score by that cut &divide; (2.9 gallons per bushel &times; 0.07633 million BTU per gallon); the cut per bushel is the average for documented no-till corn in each plant's area at 0.95 lb of nitrogen per bushel. Starting scores in the chart are what-ifs."
  - "Plant positions (5b): The Andersons Q1&ndash;Q2 2026 results; Valero Q3 2026 10-Q and Q1 2026 call; California LCFS current fuel pathways (October 2026); EPA Greenhouse Gas Reporting Program (2021&ndash;2023); EPA Renewable Fuel Standard efficient-producer determinations. None is a 45Z score. We set the bands by judgment and the project notes explain each one. Owners that report give company-wide averages, not plant scores."
  - "Plant need and nearby supply (3b): one step is 5 points on the fuel's carbon score (5 kg CO2e per million BTU &times; 0.07633 million BTU per gallon), about 0.38 kg CO2e per gallon of ethanol or 1.1 kg per bushel the plant buys. A documented no-till bushel cuts about 2.2&ndash;2.6 kg around the other plants and 1.8 kg around Coshocton (3.6&ndash;3.9 and 2.9 kg with a cover crop as well), averaged over where each plant's no-till corn is, at 0.95 lb of nitrogen per bushel; the row labels give bushels of documented no-till corn. The Census reports practices by county, so each county's corn is spread evenly over its area, the share inside a plant's 50-mile circle counts, and where circles overlap a county's corn is split among the plants whose circles cover that spot, by capacity, so no bushel is counted twice and a plant draws only on corn inside its own circle. Corn no-till: the 2022 Census reports no-till for all cropland, not by crop (about 47% of cropland in Ohio's corn counties, weighted by corn acres), and USDA publishes no county figures for corn alone. We apply a tenth, a quarter, half (default) or three quarters of each county's rate to its corn, about 1 in 20, 1 in 8, 1 in 4 and 1 in 3 corn acres statewide; the tooltips give the share of corn (by bushels) within each plant's circle. Supply counts grain corn only, not silage. The Census reports no-till and cover-crop acres for all cropland, not by crop, so in dairy counties such as Wayne, Tuscarawas and Holmes, where silage is 16&ndash;22% of corn acres, the rates applied to grain corn include silage ground, which is usually tilled and often followed by a cover crop. Statewide, silage is about 4% of corn acres. Each plant can use documented corn only up to what it buys in a year. Supply is counted by the carbon it cuts (a no-till bushel with a cover crop counts about 1.6 times a no-till bushel, a cover crop alone about 0.7) and shown as a share of what a full step takes. The Census does not say how many no-till fields also have cover crops; the central case treats the two as unrelated (about 1 in 12 no-till corn acres). The toggle's 1 in 4 and 1 in 2 options add cover crops to no-till corn beyond what the Census counts (roughly 1.6 and 2.5 times the Census cover-crop acreage), so they are adoption scenarios, not a different reading of the Census. Supply assumes documented bushels reach the plant ahead of other buyers."
  - "This page is educational and is not tax, legal, or marketing advice. Figures are estimates, not offers. The OCW 45Z calculator is Ohio Corn &amp; Wheat's tool; this page is an independent Ohio State analysis."
correction: "<strong>Draft &amp; corrections.</strong> Our carbon scores match USDA's Excel calculator in 30 test cases. Estimates may change with Treasury's final 45Z rule. If you find an error, please report it to <a href=\"mailto:lade.10@osu.edu\">lade.10@osu.edu</a> and we'll correct it."
---
