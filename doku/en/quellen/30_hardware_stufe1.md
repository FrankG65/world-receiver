# Hardware Proposal for Stage 1 (2026-12-04)

## The Project Owner's Wishes and Constraints

Stage 1 is a program on the PC that displays all possible frequencies and makes them audible. In addition, it should be possible to receive signals via the internet. Antennas can be set up in the house at any time. The location is not on a coast.

## Key Points

- **There is no antenna and no affordable receiver that does everything from 10 kHz to 6 GHz well.** It makes sense to have a main receiver for 1 kHz–2 GHz with several antenna inputs plus two to three antennas.
- **Recommended for Stage 1: approx. €600.** With this, practically everything from longwave to 2 GHz can be displayed and heard. A minimal package costs approx. €360, the extension up to 6 GHz approx. €600 extra.
- **For longwave, medium wave and shortwave, the antenna belongs on the balcony.** Inside the apartment, interference from power supplies, LED lamps and the PC strongly masks these ranges. An active loop antenna fits below the parapet.
- **A lot is available immediately and free of charge via the internet**, especially shortwave. In Friedrichshafen there is a public receiver (DK0TE, at the DHBW – Baden-Wuerttemberg Cooperative State University).
- **AIS is dropped:** not intended for this project.

## Antennas

| Range | Antenna | Location | Remark |
|---|---|---|---|
| 10 kHz–30 MHz (VLF, longwave, medium wave, shortwave) | **Active loop** (magnetic antenna), 0.8–1 m diameter, rotatable on a short stand | Balcony, below the parapet, as far as possible from the house wall and cables | Responds mainly to the magnetic field and therefore picks up less interference from the house. Rotating it allows an interference source to be nulled out. Rule of thumb: 10–20 dB less interference on the balcony than inside (not measured). |
| 25 MHz–2 GHz (FM broadcast, DAB+, airband, amateur radio, radiosondes, ISM 433/868, ADS-B) | **Discone** (broadband omnidirectional antenna) | Balcony floor or in the house as high as possible at the window | One antenna for almost all services. Weaker below approx. 100 MHz. The large Diamond D-130J is approx. 1.7 m tall and does not fit below the parapet; the compact WiMo desktop discone does. |
| 137 MHz (Meteor weather images), fine tuning | **Dipole kit** with telescopic elements | Balcony | As a V-dipole for weather satellites, otherwise as a tunable additional antenna. The American NOAA satellites have not transmitted since 2025. |
| 1,090 MHz (aircraft, ADS-B), optional | **ADS-B antenna** with 1,090 MHz filter | Balcony | A solid parapet costs range. Rule of thumb: 150–250 km instead of up to 400 km (not verified). |
| 0.6–6 GHz, only with a second device | **Log-periodic PCB** (directional antenna) | Balcony or window | Only needed if a receiver up to 6 GHz is added later. |

## Receivers

| Device | Range | Bits | Price (approx.) | Role |
|---|---|---|---|---|
| **SDRplay RSPdx-R2** | 1 kHz–2 GHz, 3 antenna inputs | 14 | €258.65 ([eleshop.de](https://eleshop.de/review/sdrplay-rspdx-r2-rf-empfanger)) | **Main receiver.** Very good on longwave, medium wave and shortwave. The three inputs allow loop, discone and dipole to be connected at the same time and switched in software. |
| SDRplay RSP1B | 1 kHz–2 GHz, 1 input | 14 | €148.99 ([Elektor](https://www.elektor.com/products/sdrplay-rsp1b-14-bit-sdr-receiver-1-khz-to-2-ghz)) | Cheaper alternative; antennas then have to be swapped by hand. |
| RTL-SDR Blog V3 (kit with dipole) | 0.5–1,766 MHz | 8 | €59 ([WiMo](https://www.wimo.com/de/rtl-sdr-v3-kit)) | Optional as a permanent receiver, e.g. for ADS-B, so that the main receiver stays free. The successor V4L needs a self-compiled driver under Ubuntu. |
| HackRF Pro | 100 kHz–6 GHz | 8 | €429 ([Elektor](https://www.elektor.com/products/great-scott-gadgets-hackrf-pro-sdr-100-khz-6-ghz)) | Optional for 2–6 GHz and a quick overview of the whole range up to 6 GHz. Clearly weaker on shortwave than the SDRplay. |

Note on Linux support: the RSPdx-R2 needs the SDRplay API version 3.15 or later. A user report from 2024 states that SDR++ did not recognize the device, while it worked via SoapySDR. This will be the first thing tested during setup.

## Packages and Costs

Prices incl. VAT, excluding shipping, as of 2026-12-04. eBay and dollar prices are snapshots.

**Minimal, approx. €360** (LW to 2 GHz, simple antennas)

| Item | Price |
|---|---|
| SDRplay RSPdx-R2 | €259 |
| Active loop MLA-30+ (entry-level model, noisier) | approx. €36 |
| RTL-SDR Blog dipole kit | approx. €20 |
| FM band-stop filter, 10 m H-155 coaxial cable with connectors, clip-on ferrites | approx. €45 |

**Recommended, approx. €600** (much better loop, discone for VHF/UHF)

| Item | Price |
|---|---|
| SDRplay RSPdx-R2 | €259 |
| Active loop: LZ1AQ AAA-1C amplifier ([active-antenna.eu](https://active-antenna.eu/amplifier-kit/)) plus self-built 1 m ring made of aluminum or coax tube | approx. €133 + €20 |
| WiMo desktop discone 25–2,000 MHz with magnetic base and cable ([wimo.com/de/18065](https://www.wimo.com/de/18065)) | €99 |
| RTL-SDR Blog dipole kit | approx. €20 |
| FM band-stop filter, cable, ferrites, balcony stand/railing mount | approx. €70 |

**Extension up to 6 GHz and permanent reception, approx. +€600**

| Item | Price |
|---|---|
| HackRF Pro | €429 |
| Log-periodic antenna 0.6–6.5 GHz | approx. €31 |
| RTL-SDR Blog V3 kit for permanent ADS-B reception | €59 |
| ADS-B antenna TEN-90 and 1,090 MHz filter | approx. €67 |
| Powered USB hub with power supply | approx. €35 |

About the loop: the well-known Wellbrook ALA1530 is no longer available. The company closed in 2023; only used units remain. A ready-made top-class loop is the Bonito MegaLoop FX for €489 ([wimo.com/de/ml-fx](https://www.wimo.com/de/ml-fx)). It is only worthwhile once the LZ1AQ loop reaches its limits.

## Interference in the Apartment

| Interference source | Remedy |
|---|---|
| Switch-mode power supplies (laptop, USB chargers), LED lamps | Track them down with a battery radio, switch off circuit breakers one by one, replace devices |
| Powerline adapters (internet over the mains wiring, also at the neighbors') | Replace with LAN cable or Wi-Fi, otherwise report to the Bundesnetzagentur (German Federal Network Agency) |
| PC and USB | Ferrite cores on USB and power cables, place the receiver away from the PC using a USB extension cable |
| Common-mode currents on the antenna cable | Ferrites at the antenna connector and where the cable enters the house |
| Strong FM and DAB transmitters | FM band-stop filter in front of the receiver |

## What Is Not Possible or Dropped in Stage 1

- **Above 2 GHz:** only with the extension (HackRF Pro). There you mostly only see that something is being transmitted (Wi-Fi, radar); little is audible.
- **QO-100 (amateur radio satellite, 10 GHz):** needs a satellite dish (60 cm–1 m) with LNB and a clear view to the south-southeast (in Central Europe approx. 30–35° elevation). Behind a balcony parapet this only works if the dish stands far enough behind the parapet – as a rule of thumb about 1.5 times as far as the parapet rises above the center of the dish. On a deep south-facing balcony this is possible. Coated glass strongly attenuates the signal. Postponed; materials approx. €75.
- **AIS:** dropped (not intended for this project).

## Reception via the Internet

Public receivers of other radio enthusiasts can be used free of charge in the browser or via a program. The same interception rules apply to them (§ 5 TDDDG – German Telecommunications Digital Services Data Protection Act). Recording and passing on messages that are not intended for the general public is prohibited.

| Service | Range | Notes |
|---|---|---|
| **KiwiSDR network** ([rx.kiwisdr.com](http://rx.kiwisdr.com), map [rx.linkfanel.net](http://rx.linkfanel.net)) | Mostly 0–30 MHz | 841 public receivers (2026-12-04), typically 4–8 users per device. Most have time limits (e.g. 30 min per day). |
| **WebSDR** ([websdr.org](http://websdr.org)) | Mostly shortwave | University of Twente (NL) covers 0–29 MHz continuously and handles hundreds of listeners at once. |
| **OpenWebRX receivers** ([receiverbook.de](https://www.receiverbook.de)) | Often also VHF and higher | With built-in decoders. Depends on the operator. |
| **SpyServer network** ([airspy.com/directory](https://airspy.com/directory)) | Up to 1.8 GHz depending on the device | Most important public source for VHF/UHF as raw data. Usable under Linux with SDR++. Usually only a few users at once. |
| **Data services** (adsb.lol, SondeHub, SatNOGS) | Aircraft, radiosondes, satellites | No audio, but decoded positions and data. Free of charge with an open license. |

**Receivers in the region:**

| Region | Receiver | Range |
|---|---|---|
| Southern Germany | **DK0TE, DHBW Friedrichshafen**, KiwiSDR: [kiwisdr.inf.dhbw-ravensburg.de:8073](http://kiwisdr.inf.dhbw-ravensburg.de:8073) | 0–30 MHz |
| Southern Germany | **DK0TE WebSDR**: [dk0te.inf.dhbw-ravensburg.de:8901](http://dk0te.inf.dhbw-ravensburg.de:8901/) | Shortwave amateur radio bands 160–10 m |
| Switzerland/Austria | Several public KiwiSDRs | KiwiSDR 0–30 MHz |
| Switzerland | Including a device for airband 110–142 MHz | KiwiSDR |
| Switzerland | KiwiSDR 0–30 MHz and WebSDR 2 m at one site | SW, 144 MHz |

**What the internet covers and what it doesn't:** shortwave is available almost seamlessly and worldwide, with waiting times and time limits. FM broadcast, DAB+, airband, 433/868 MHz and other local signals are only available sporadically. For those you need your own hardware. The delay is between 0.5 and a few seconds.

**Integration into the Weltempfänger (World Receiver) program:** for KiwiSDR there is the official Python client kiwiclient ([github.com/jks-prv/kiwiclient](https://github.com/jks-prv/kiwiclient)), which delivers audio, raw data and waterfall. SDR++ can use SpyServer directly as a source. WebSDR has no interface and is explicitly not cleared for automated use. The internet part can be developed right away, without any hardware of one's own.

## Software and PC

| Program | Task |
|---|---|
| **SDR++** | Fast program for spectrum, waterfall and listening, with frequency manager and scanner. Can integrate SpyServer internet receivers. One device per window. |
| **SDRangel** | Several devices at once in one program, many decoders. |
| **OpenWebRX+** | Operation in the browser, several devices, decoders in the background. Planned core for continuous operation. |
| **hackrf_sweep** | Overview of 1 MHz–6 GHz in seconds (HackRF only), not for listening. |

PC: Ubuntu 24.04 or newer; 4 CPU cores from approx. 8th-generation Intel i5 or Ryzen 5 are enough for one device, 8–16 GB RAM, normal integrated graphics. USB 2.0 is sufficient for SDRplay, RTL-SDR and HackRF. Connect several devices via a powered USB hub with its own power supply (values from experience).

## Open Decision

The project owner decides (since decided on 2026-12-04: internet reception first, own hardware later with the “Recommended” package; see chapter “Plan: Internet Reception Program (Stage 1a)”):

1. Which package: Minimal (approx. €360), Recommended (approx. €600), each with or without the extension up to 6 GHz (approx. +€600).
2. Whether to start with the internet part of the program before buying the hardware.
3. Helpful: Which way does the balcony face and how deep is it? Does it have a solid, a glass or a railing parapet? ADS-B range and QO-100 depend on this.
