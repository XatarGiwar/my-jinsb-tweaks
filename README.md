# my-jinsb-tweaks

A source for [jinsb](https://github.com/34306/jinsb). Add this address in the app's Sources tab:

    https://raw.githubusercontent.com/XatarGiwar/my-jinsb-tweaks/main

| tweak | what it does |
|---|---|
| SideButtonLog | writes each side button press SpringBoard receives to jinsb's log; changes nothing |

`src/` holds the tweaks. The files jinsb downloads are built from it, in a checkout of jinsb:

    tools/make_source.py <this repo>/src -o <this repo>
