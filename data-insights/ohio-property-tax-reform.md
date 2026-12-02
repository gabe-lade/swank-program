---
layout: data-insight
title: "Ohio's Property Tax Explained"
permalink: /data/insights/ohio-property-tax-reform/
description: "What Ohio's property tax is, what one bill is made of, and where the money goes — the tools and data behind it."
eyebrow: "Interactive explainer"
topic: "Taxes"
subtitle: "What the property tax is, what one bill is made of, and where the money goes &mdash; the data behind our newsletter series on the property tax."
updated: "December 2026"
authors:
  - name: "Gabriel E. Lade"
    url: "https://gabe-lade.github.io/"
  - name: "Alex Ryan"
stats:
  - value: "$22.6B"
    label: "Real property tax charged in tax year 2025, more than all income taxes in Ohio combined (state, city and school district; $18.0B, latest year available for each)"
  - value: "61%"
    label: "Share that goes to school districts (63% with career-technical districts)"
  - value: "~60%"
    label: "Share of township revenue that comes from the property tax"
stats_note: "First two tiles: real property tax charged on homes, farms and businesses in tax year 2025, after the state's reductions that offset rising values (HB 920) and before the state's credits; source: Ohio Department of Taxation Tax Data Series. Third tile: property tax as a share of each type of government's total revenue, U.S. Census Bureau Government Finance Database, 2022. Shares are rounded."
intro:
  - "Ohio's real property tax is the largest single tax in the state, and it is the one a proposed constitutional amendment would end. This page collects the tools and numbers on it. We take no position on the amendment; everything here is built from public Ohio Department of Taxation data, and we will add to the page over the coming months."
  - "Section 2 shows any Ohio bill levy by levy: click a spot on the map, or start with the example home near Ohio State's campus."
blocks:
  - type: heading
    id: "what-it-is"
    text: "1 &middot; What the property tax is"
  - type: para
    text: "Ohio's property tax is a local tax. The State of Ohio levies none of it; every dollar goes to the county, the city or township, the school district and other local governments. A bill adds up every levy from each government that overlaps your property. The terms below follow the order of the bill in the tool. <strong><a href=\"https://gelade1.substack.com/p/whats-at-stake-if-ohio-votes-to-abolish\">Read the full piece: Ohio may vote to abolish the property tax. What's at stake? &rarr;</a></strong>"
  - type: labelledBullets
    items:
      - label: "Taxable value."
        text: "35% of the county auditor's appraised (market) value. Farmland enrolled in CAUV is valued on what the land earns from farming instead."
      - label: "Mills."
        text: "Rates are quoted in mills: dollars of tax per $1,000 of taxable value (so 10 mills is a 1% tax on taxable value)."
      - label: "Inside and voted millage."
        text: "Up to 10 mills are levied without a vote (inside millage). The rest were approved by voters."
      - label: "Reduction factors (HB 920)."
        text: "A 1976 law keeps most voted levies from collecting more from existing property when values rise, so the rate charged (the effective rate) is often well below the rate voters approved. A school district's operating levies can't be cut below 20 mills in all."
      - label: "State credits."
        text: "The state pays part of the bill on homes and farmland: 10% of qualifying levies, plus 2.5% for owner-occupied homes. Some school districts also get the Inflation Cap Credit (H.B. 186, 2025). Owners 65 or older or disabled, with incomes of $40,000 or less, can get the homestead exemption."
  - type: map
    id: "bill-estimator"
    heading: "2 &middot; Your property tax bill, levy by levy"
    desc: "Click a spot on the map, enter a value and pick the type of property. The tool finds the spot's taxing district and estimates the 2025 bill one levy at a time: which government levies it, what it pays for, the rate voters approved and the rate charged, and the state credits it gets. It also shows how the credits scheduled for 2026 to 2029 would change the same bill. This is an estimate, not your tax bill. For most spots (about 97%) we use that district's own 2025 levies. For the rest we can't match one district, so we flag the result as approximate."
    file: "Levy-by-levy bill estimator"
    embed: "/assets/data-insights/ohio-property-tax-reform/levy_bill.html"
    frame_id: "bill-frame"
    autoresize: true
    title: "Map that estimates an Ohio property tax bill levy by levy"
  - type: map
    id: "where-it-goes"
    heading: "3 &middot; What Ohio's property tax pays for"
    desc: "The tool above splits one bill by purpose. Here is the same split for the whole state: every levy on homes, farms and businesses in tax year 2025, before the state's credits."
    file: "Property tax by purpose, statewide"
    embed: "/assets/data-insights/ohio-property-tax-reform/purpose_shares.html?v=2026-12-01a"
    autoresize: true
    title: "Bar chart of Ohio's real property tax by purpose, tax year 2025"
  - type: para
    text: "By type of government, school districts get about <strong>61 cents</strong> of each dollar and career-technical districts <strong>2.6 cents</strong>; counties get 16.5 cents, townships 7.4 cents, cities and villages 6.5 cents, and special districts such as libraries and parks 6.1 cents (Ohio Department of Taxation, tax year 2025). How much each depends on it differs: the property tax is about 60% of township revenue and 42% of school district revenue, but about 7% for cities, which can levy an income tax (U.S. Census Bureau Government Finance Database, 2022). See the <a href=\"../ohio-tax-explainer/#the-money\">Ohio Tax Explainer</a> for every tax."
  - type: heading
    id: "coming"
    text: "4 &middot; Coming to this page"
  - type: labelledBullets
    items:
      - label: "Reappraisal:"
        text: "how a reappraisal can raise a bill without a new levy, and why it can rise faster in school districts whose rate is held at a 20-mill minimum."
      - label: "The 2025 law changes:"
        text: "what HB 96, HB 186 and HB 129 change on the bill in your mailbox."
      - label: "Farmland:"
        text: "a county map of what farmland pays per acre under CAUV."
      - label: "Who pays:"
        text: "the tax by income, and for owners versus renters."
      - label: "The Ohio Tax Model (early 2027):"
        text: "change one tax, choose how to pay for it, see who pays."
use_cite:
  heading: "Use &amp; cite this tool"
  rows:
    - label: "Best for:"
      text: "Residents, local officials, reporters and researchers."
    - label: "Bill estimator:"
      text: "Enter the appraised (market) value from your county auditor's site and choose owner-occupied home, rental or other home, farm, or commercial. For farmland enrolled in CAUV, enter the taxable value from the auditor's card instead. Special assessments and flat per-parcel charges are not included."
citation: "Lade, Gabriel E., and Alex Ryan. \"Ohio's Property Tax Explained.\" C. William Swank Program in Rural-Urban Policy, The Ohio State University, 2026."
related:
  heading: "Read more"
  items:
    - label: "\"Ohio May Vote to Abolish the Property Tax. What's at Stake?\" (Substack)"
      url: "https://gelade1.substack.com/p/whats-at-stake-if-ohio-votes-to-abolish"
    - label: "Ohio Tax Explainer"
      url: "../ohio-tax-explainer/"
sources:
  - "Rates and taxing districts: Ohio Department of Taxation Tax Data Series, Property Tax Rates by Levy (tax year 2025), and PD-23 (the department's table of real property tax charged by county, Class I residential/agricultural plus Class II commercial/industrial, net of HB 920 reduction factors). Taxing-district boundaries: Ohio Department of Taxation and the Ohio Geographically Referenced Information Program (OGRIP) at ODOT, with U.S. Census TIGER for counties and school districts."
  - "Estimator method: each spot is matched to its Ohio Department of Taxation taxing district (4,479 districts). About 97% of the state's area matches (96.7% on a grid we checked). For those spots the tool lists every levy in the department's Property Tax Rates by Levy file for that district, tax year 2025: the voted rate and the effective rate after HB 920 (Class I for homes and farms, Class II for commercial property). Taxable value is 35% of the appraised value. The other 3% are flagged approximate. On nine real bills in Franklin, Cuyahoga and Hamilton counties (owner-occupied homes, rentals and a commercial parcel), the tool came within $1 of the bill, before special assessments, flat charges, one Hamilton County credit the tool does not include, and, in Franklin, the Inflation Cap Credit the county applied after the bill."
  - "Credits: the state's 10% (homes and farmland) and 2.5% (owner-occupied homes) credits apply only to levies the department flags as qualifying, mostly those approved before late 2013; commercial property gets neither. The Inflation Cap Credit (H.B. 186, R.C. 319.303) uses the school district and career center credit factors the state certified for tax year 2025; Franklin County applied the 2025 credit after the bills went out, as a credit on the first-half 2026 bill or against any balance still due (Franklin County Auditor's office), so the tool includes it there but Franklin's 2025 bills do not show it. New construction and other added value may not get the credit. The homestead exemption is $29,000 of market value for owners who qualify by age or disability with income of $40,000 or less (Ohio Department of Taxation, Tax Expenditure Report FY2026-27). The 2026 to 2029 panel applies the credit schedule in current law to the same 2025 levies: the 10% credit on homes falls to 7.5%, 5%, 2.5% and 0, the owner-occupancy credit rises to 5.70%, 8.92%, 12.15% and 15.38%, and farmland keeps 10%."
  - "What each levy pays for: we sorted the 1,412 levy names in the department's file into 22 purposes by the levying government and keywords in the levy's name; a line-by-line hand review is under way. Levies whose purpose we could not tell are labeled Other (well under 1% of tax dollars). The statewide chart weights each levy's effective rate by its district's taxable value from the department's tax year 2025 abstract; it totals $22.4B, within 1% of the abstract's real property tax charged."
  - "Revenue shares by government (townships about 60%, school districts about 42%, cities about 7%): U.S. Census Bureau Government Finance Database, 2022, property tax as a share of total revenue. The $18.0B income-tax comparison sums state, city and school-district income taxes, latest year available for each."
  - "Statewide shares of the tax by type of government (60.8% school districts, 2.6% career-technical, 16.5% counties, 7.4% townships, 6.5% cities and villages, 6.1% special districts): Ohio Department of Taxation PD-23 real property tax charged by type of government, tax year 2025."
  - "Real property only; the roughly $2.6B tax on public-utility tangible personal property is not included."
correction: "<strong>Accuracy &amp; corrections.</strong> We built this from public data. With thousands of overlapping governments, some errors are likely. If you spot one, email <a href=\"mailto:lade.10@osu.edu\">lade.10@osu.edu</a>."
---
