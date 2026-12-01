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
  - value: "Local"
    label: "Property taxes are local taxes. The State of Ohio levies none; every dollar goes to local governments and schools."
stats_note: "First two tiles: real property tax charged on homes, farms and businesses in tax year 2025, after the state's reductions that offset rising values (HB 920) and before the state's credits; source: Ohio Department of Taxation Tax Data Series. Third tile: property tax as a share of each type of government's total revenue, U.S. Census Bureau Government Finance Database, 2022. Shares are rounded."
intro:
  - "Ohio's real property tax is the largest single tax in the state, and it is the one a proposed constitutional amendment would end. This page collects the tools and numbers on it. We take no position on the amendment; everything here is built from public Ohio Department of Taxation data, and we will add to the page over the coming months."
  - "Start with the estimator below."
blocks:
  - type: heading
    id: "what-it-is"
    text: "1 &middot; What the property tax is"
  - type: para
    text: "Ohio taxes property on 35% of its appraised value (farmland is valued under CAUV, a formula based on what the land earns from farming). Rates are quoted in <strong>mills</strong>: dollars of tax per $1,000 of that taxable value. A bill adds up every levy from each overlapping government: county, city or township, schools, career center, library, parks and more. Up to 10 mills are levied without a vote (inside millage) and the rest were approved by voters. A 1976 law (HB 920) keeps most voted levies from collecting more from existing property when values rise, so the rate you pay is often well below the rate voters approved. <strong><a href=\"https://gelade1.substack.com/p/whats-at-stake-if-ohio-votes-to-abolish\">Read the full piece: Ohio may vote to abolish the property tax. What's at stake? &rarr;</a></strong>"
  - type: map
    id: "bill-estimator"
    heading: "2 &middot; Your property tax bill, levy by levy"
    desc: "Click a spot on the map, enter a value and pick the type of property. The tool finds the spot's taxing district and estimates the 2025 bill one levy at a time: which government levies it, what it pays for, the rate voters approved and the rate charged, and the state credits it gets. It also shows how the credits scheduled for 2026 to 2029 would change the same bill. This is an estimate, not your tax bill. For most spots (about 97%) we use that district's own 2025 levies. For the rest we can't match one district, so we flag the result as approximate."
    file: "Levy-by-levy bill estimator"
    embed: "/assets/data-insights/ohio-property-tax-reform/levy_bill.html"
    frame_id: "bill-frame"
    autoresize: true
    title: "Map that estimates an Ohio property tax bill levy by levy"
  - type: para
    text: "Here is one real bill. A Hilliard home valued at $494,400 paid $11,558 for tax year 2025 (the net bill, after state credits) across 49 levies from seven governments. About 58 cents of each dollar went to the Hilliard school district, 16 cents to the township fire district that serves this part of Hilliard, about 12.5 cents to four county social-service boards, and 2 cents to the city, with the rest going to the county, the township, the library, the career center and Columbus State. The tool above shows each of the 49 levies."
  - type: heading
    id: "where-it-goes"
    text: "3 &middot; Where the money goes"
  - type: para
    text: "Of every dollar of real property tax charged statewide in tax year 2025, about <strong>60.8 cents</strong> goes to school districts, <strong>2.6 cents</strong> to career-technical districts (<strong>63.4 cents</strong> together), <strong>16.5 cents</strong> to counties, <strong>7.4 cents</strong> to townships, <strong>6.5 cents</strong> to cities and villages, and <strong>6.1 cents</strong> to special districts such as libraries and parks. These are rounded to a tenth of a cent, so they add to 99.9 rather than 100. Townships draw about 60% of their revenue from the property tax, school districts about 42%, and cities about 7%, because cities can levy an income tax (U.S. Census Bureau Government Finance Database, 2022). The shares are after the state's rate reductions and before its credits. See the <a href=\"../ohio-tax-explainer/#the-money\">Ohio Tax Explainer</a> for every tax."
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
  - "Estimator method: each spot is matched to its Ohio Department of Taxation taxing district (4,479 districts). About 97% of the state's area matches (96.7% on a grid we checked). For those spots the tool lists every levy in the department's Property Tax Rates by Levy file for that district, tax year 2025: the voted rate and the effective rate after HB 920 (Class I for homes and farms, Class II for commercial property). Taxable value is 35% of the appraised value. The other 3% are flagged approximate. On nine real bills in Franklin, Cuyahoga and Hamilton counties (owner-occupied homes, rentals and a commercial parcel), the tool came within $1 of the bill, before special assessments, flat charges and one Hamilton County credit the tool does not include."
  - "Credits: the state's 10% (homes and farmland) and 2.5% (owner-occupied homes) credits apply only to levies the department flags as qualifying, mostly those approved before late 2013; commercial property gets neither. The Inflation Cap Credit (H.B. 186, R.C. 319.303) uses the school district and career center credit factors the state certified for tax year 2025; Franklin County's 2025 bills do not show it, so the tool leaves it out there. New construction and other added value may not get the credit. The homestead exemption is $29,000 of market value for owners who qualify by age or disability with income of $40,000 or less (Ohio Department of Taxation, Tax Expenditure Report FY2026-27). The 2026 to 2029 panel applies the credit schedule in current law to the same 2025 levies: the 10% credit on homes falls to 7.5%, 5%, 2.5% and 0, the owner-occupancy credit rises to 5.70%, 8.92%, 12.15% and 15.38%, and farmland keeps 10%."
  - "What each levy pays for: we sorted the 1,412 levy names in the department's file into 22 purposes by the levying government and keywords in the levy's name; a line-by-line hand review is under way. Levies whose purpose we could not tell are labeled Other (well under 1% of tax dollars)."
  - "Revenue shares by government (townships about 60%, school districts about 42%, cities about 7%): U.S. Census Bureau Government Finance Database, 2022, property tax as a share of total revenue. The $18.0B income-tax comparison sums state, city and school-district income taxes, latest year available for each."
  - "Statewide shares of the tax by type of government (60.8% school districts, 2.6% career-technical, 16.5% counties, 7.4% townships, 6.5% cities and villages, 6.1% special districts): Ohio Department of Taxation PD-23 real property tax charged by type of government, tax year 2025."
  - "Real property only; the roughly $2.6B tax on public-utility tangible personal property is not included."
correction: "<strong>Accuracy &amp; corrections.</strong> We built this from public data. With thousands of overlapping governments, some errors are likely. If you spot one, email <a href=\"mailto:lade.10@osu.edu\">lade.10@osu.edu</a>."
---
