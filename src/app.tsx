import React, { useCallback, useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  APIProvider,
  MapCameraProps,
  Map,
  MapCameraChangedEvent,
  InfoWindow,
  Marker,
} from "@vis.gl/react-google-maps";

import { GeoJsonLayer, ScatterplotLayer } from "@deck.gl/layers/typed";
import { MVTLayer } from "@deck.gl/geo-layers/typed";
import { TripsLayer } from "@deck.gl/geo-layers/typed";
import Stack from "@mui/material/Stack";
import IconButton from "@mui/material/IconButton";
import DeleteIcon from "@mui/icons-material/Delete";

import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

import FormControlLabel from "@mui/material/FormControlLabel";
import FormControl from "@mui/material/FormControl";
import FormLabel from "@mui/material/FormLabel";
import { Backdrop, Checkbox, colors, Typography } from "@mui/material";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import Modal from "@mui/material/Modal";
import Dialog from "@mui/material/Dialog";
import FormGroup from "@mui/material/FormGroup";
import Switch from "@mui/material/Switch";

import type { Feature, GeoJSON } from "geojson";
import moment from "moment";
import { DeckGlOverlay } from "./deckgl-overlay";
import { Complaints } from "./components/complaints";
import { wMain } from "./components/wMain";
import { Photo } from "./components/Photo";
import { wHydrant } from "./components/wHydrant";
import { wControlvalve } from "./components/wControlValve";
import { sGravity } from "./components/sGravity";
import { sMH } from "./components/sMH";
import { Drain } from "./components/swDrain";
import { HistoryTrips } from "./components/trip-history";
import { Trips } from "./components/trip-2024-09-18";
import { WaterLateral } from "./components/WaterLateral";
import { SewerLateral } from "./components/SewerLateral";

import { path } from "./components/circle-01";
import { path02 } from "./components/circle-water";
import { path03 } from "./components/circle-sewer";
import { path04 } from "./components/circle-drain";
import { DataFilterExtension } from "@deck.gl/extensions/typed";

import type { LayersList } from "@deck.gl/core/typed";
import { PathStyleExtension } from "@deck.gl/extensions/typed";
import { users } from "./components/Point";
import { format } from "date-fns";

import axios, { AxiosResponse } from 'axios';

import { Authenticator } from '@aws-amplify/ui-react';

import { Amplify } from "aws-amplify";
import outputs from "../amplify_outputs.json";
import '@aws-amplify/ui-react/styles.css';
import type { Schema } from "../amplify/data/resource";
import { generateClient } from "aws-amplify/data";
import { StorageImage } from "@aws-amplify/ui-react-storage"; //Hong

import { View } from "@aws-amplify/ui-react";

import PDFViewer from './components/PDFviewer';

import { useAuthenticator } from '@aws-amplify/ui-react';


Amplify.configure(outputs);

const client = generateClient<Schema>();

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 400,
  bgcolor: 'background.paper',
  border: '2px solid #000',
  boxShadow: 24,
  p: 4,
};

// Hong's addition
export type CustomEvent = {
  target: HTMLInputElement
}
// Hong's addition end

interface User {
  timestamp: number;
  lat: number;
  lng: number;
}

const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

const initialDate = new Date("2025-05-01");
const daysToAdd = 7;
const newDate = addDays(initialDate, daysToAdd);

const MAP_IDS = [
  "4cc977500e94ac8f",
  "4cc977500e94ac8f",
  "4cc977500e94ac8f",
  "4cc977500e94ac8f",
];

const API_KEY = "AIzaSyBsntctk2YsoHxr_PeyfjeNhzbQZ_d4gsw";
//globalThis.GOOGLE_MAPS_API_KEY ?? (process.env.GOOGLE_MAPS_API_KEY as string);

//const step = 0.04;
const step = 0.01;
const intervalMS = 1;
const loopLength = 60;

const DATA_URL =
  "https://ja2t6m8hoa.execute-api.us-east-2.amazonaws.com/test/search-route";

const History_URL = "https://ao5cz2bqph.execute-api.us-east-1.amazonaws.com/test/getData";

const AIR_PORTS =
  "https://iwuyhcysnc.execute-api.us-east-1.amazonaws.com/test/getData";

// const water_circle="https://tedwjjtdb4.execute-api.us-east-1.amazonaws.com/test-01/getData";

// const wastewater_circle="https://18s8lbs5sf.execute-api.us-east-1.amazonaws.com/test/getData";

// const stormwater_circle="https://g1tmm4m3al.execute-api.us-east-1.amazonaws.com/test/getData";

const INITIAL_CAMERA_STATE = {
  center: {
    lat: 26.00068,
    lng: -80.20321,
  },
  zoom: 16,
  heading: 0,
  tilt: 0,
};

const head_address = "https://amplify-d2iw6mhddqf7by-ma-reactstoragebucketfbe65d-mbz3bjwjojue.s3.us-east-2.amazonaws.com/picture-submissions/";
const tail_address = "?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Content-Sha256=UNSIGNED-PAYLOAD&X-Amz-Credential=ASIAVA5YLATF2DH6URWM%2F20250414%2Fus-east-2%2Fs3%2Faws4_request&X-Amz-Date=20250414T005731Z&X-Amz-Expires=300&X-Amz-Security-Token=IQoJb3JpZ2luX2VjEIH%2F%2F%2F%2F%2F%2F%2F%2F%2F%2FwEaCXVzLWVhc3QtMiJHMEUCIQD56eVAjXJA9eJsVvYbHqFqfZ2XxYmFu5csp9y7hxjVsAIgYced8QLc929bkWTiKNMhuZD3v8PMKXb0iqa92vxYGQMq5gII%2Bv%2F%2F%2F%2F%2F%2F%2F%2F%2F%2FARAAGgwzNDU1OTQ1OTQ1MDciDFK7Mccu6ezj8tutNyq6AlSMf6Vi3Pa%2FgQmm8jFXMcTMxjcUiMtfMefFumiRxPLZbnMR8k68P2qsAe68daaOQl4jPGd8DfLwociWUwXP7U5jduH%2Bql811najnDMDUuYOaxgJUSuNq34Mw2vF3WIUDqc0MRSb3ug9gI9y7Z%2Bx3ULE235dTMFT7aBXJbkTC3n%2BvSGyNu2gnDufi%2F4DTWJ87QMt1dMlLe3ZNeWd4y6F0fZeRRejxBUvtFkJbL5f%2F%2BuzVYBCJ7aHLrkUeRloltfe15UhcFiNCsLuiewKOpZVYbul%2FX4mZJmaKmMpCU%2FZ%2BoNYcHvx21b%2BK8kT636L60Smf8GZvx2VrwdFpYjDHWpNvMZYnISubsSWHZkS%2FW9jfTmA62VDXj06%2Fl9jhWze2%2BKdI7UyxiGMWL6j6MDHiaozh6gloT%2FxbxG8w52BMOq38b8GOq0CKCDHp9wGQssmQIsyEDfMg%2BWf6fqestpTCk%2FEaGcFeGd%2BO3nIj6k2II2MyKCiFY9V%2F%2FHXeQWGQHXAEjUgQbGt0nweoZdSs8KFk1p%2FUZqlgcXERhpDWLNzCzpwMpOwgpnX84IfQ%2Bnw5q0wdNFHYPuobkwc3vXqwANpDHZ1J%2FClcQwVWKS1TUNBRcJrh%2BwDigqB1dOlPKC%2F9A84GEGsF0DVSbmmpmaakjJ7LaH7qVlL6lF9vNHJXzhPcmz%2Bvd1i8GAQrNIAI36iKrNl34VaegWFQ46s8E%2Bld%2B9Yt7sMrnEAxyXDIFKu6H8Iprjo%2Fp%2B6rJ5aWAxpl4TwJMLaPoeKEUzvBjybXLWKzC1wZAKXLNmOZ0K9UOlDMNpbN9PUcz6m3zdaJ5eB9qCnQTckhY7SJA%3D%3D&X-Amz-Signature=acc0939bddbfa603a2bc6f51a990f7b07861dcf8adfc5dc72bb23ea13667549e&X-Amz-SignedHeaders=host&x-amz-checksum-mode=ENABLED&x-id=GetObject";

const App = () => {
  const { signOut } = useAuthenticator();
  const [location, setLocation] = useState<Array<Schema["Location"]["type"]>>([]);
  const [photoPaths, setPhotoPaths] = useState<string[]>([]);
  const [time, setTime] = useState(0);
  const [interval, setCurrentInterval] = useState<number | null>(null);
  const [running, setRunning] = useState(false);
  const [clickInfo, setClickInfo] = useState(null);
  const [cameraState, setCameraState] =
    useState<MapCameraProps>(INITIAL_CAMERA_STATE);
  const [round, setRound] = useState(false);
  const [develop, setDevelop] = useState(false);
  const [switch1, setSwitch1] = useState(false);
  const [switch2, setSwitch2] = useState(true);
  const [switch3, setSwitch3] = useState(true);
  const [switch4, setSwitch4] = useState(false);
  const [switch5, setSwitch5] = useState(false);
  const [activePosition, setActivePosition] = useState(null);
  const [currentPosition, setCurrentPosition] =
    useState<google.maps.LatLngLiteral | null>(null);

  // we only want to receive cameraChanged events from the map the
  // user is interacting with:
  const [activeMap, setActiveMap] = useState(1);
  const [open, setOpen] = useState(false);

  const [water, setWater] = useState<User[]>([]);
  const [wastewater, setWastewater] = useState<User[]>([]);
  const [stormwater, setStormwater] = useState<User[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const [open1, setOpen1] = useState(false);
  const handleOpen1 = () => setOpen1(true);
  const handleClose1 = () => setOpen1(false);

  const [open2, setOpen2] = useState(false);
  const handleOpen2 = () => setOpen2(true);
  const handleClose2 = () => setOpen2(false);

  const [open3, setOpen3] = React.useState(false);
  const handleOpen3 = () => setOpen3(true);
  const handleClose3 = () => setOpen3(false);

  console.log(Complaints);

  useEffect(() => {
    const fetchWater = async () => {
      try {
        // Specify the response type as AxiosResponse<{ data: User[] }>
        const response: AxiosResponse<{ data: User[] }> = await axios.get('https://tedwjjtdb4.execute-api.us-east-1.amazonaws.com/test-01/getData');
        setWater(response.data.data);
      } catch (err) {
        setError('Failed to fetch water');
      }
    };

    fetchWater();
  }, []);

  useEffect(() => {
    const fetchwastewater = async () => {
      try {
        // Specify the response type as AxiosResponse<{ data: User[] }>
        const response: AxiosResponse<{ data: User[] }> = await axios.get('https://18s8lbs5sf.execute-api.us-east-1.amazonaws.com/test/getData');
        setWater(response.data.data);
      } catch (err) {
        setError('Failed to fetch wastewater');
      }
    };

    fetchwastewater();
  }, []);

  useEffect(() => {
    const fetchstormwater = async () => {
      try {
        // Specify the response type as AxiosResponse<{ data: User[] }>
        const response: AxiosResponse<{ data: User[] }> = await axios.get('https://g1tmm4m3al.execute-api.us-east-1.amazonaws.com/test/getData');
        setWater(response.data.data);
      } catch (err) {
        setError('Failed to fetch stormwater');
      }
    };

    fetchstormwater();
  }, []);

  useEffect(() => {

    client.models.Location.observeQuery().subscribe({
      next: (data) => setLocation([...data.items]),
    });
  }, []);

  if (error) return <div>{error}</div>;

  // console.log(plotData);

  const handleInfoWindowClose = () => {
    setActivePosition(null);
    setClickInfo(null);
  };

  const handleRoundChange = () => {
    setRound(!round);
  };
  const handleDevelop = () => {
    setDevelop(!develop);
  };

  const handleSwtich1 = () => {
    setSwitch1(!switch1);
  };
  const handleSwitch2 = () => {
    setSwitch2(!switch2);
  };

  const handleSwitch3 = () => {
    setSwitch3(!switch3);
  };

  const handleSwitch4 = () => {
    setSwitch4(!switch4);
  };

  const handleSwitch5 = () => {
    setSwitch5(!switch5);
  };

  const handleTimePlus = () => {
    setTime(time + 1);
  };

  const handleTimeMinus = () => {
    setTime(time - 1);
  };

  const handleOpen_search = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setCurrentPosition({ lat: latitude, lng: longitude });
        },
        (error) => {
          console.log(error);
        }
      );
    } else {
      console.log("Geolocation is not supported by this browser.");
    }
  };

  const handleOpen_clear = () => {
    setCurrentPosition(null);
  };
  const handleCameraChange = useCallback((ev: MapCameraChangedEvent) => {
    setCameraState(ev.detail);
  }, []);

  const handleChange_switch = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRunning(event.target.checked);
  };

  function formatTime(time: any) {
    {
      return moment(1729468800000 + time * 86400000).format("YYYY/MM/DD");
    }
  }

  function formatPhase(time: any) {
    if (time < 248) {
      return "Phase 1";
    } else if (time < 310) {
      return "Phase 2";
    } else {
      return "Phase 3";
    }
  }

  function valuetext(value: number) {
    return `${value}`;
  }

  function valueWeek(value: number) {
    return `${(value / 7).toFixed(0)}`;
  }

  const animate = () => {
    if (running) {
      setTime((t) => (t + step) % loopLength);
      //console.log(time);
    }
  };

  useEffect(() => {
    if (!running) {
      if (interval !== null) {
        clearInterval(interval);
      }

      return;
    }
    // start loop
    const currentInterval: number = setInterval(
      animate,
      intervalMS
    ) as unknown as number;
    if (currentInterval !== null) {
      setCurrentInterval(currentInterval);
    }

    return () => clearInterval(currentInterval);
  }, [running]);

  const layers01 = [
    new TripsLayer({
      id: "trips",
      data: History_URL,
      getPath: (d: any) => d.path,
      getTimestamps: (d: any) => d.timestamps,
      getColor: (f) =>
        f.vendor === 0
          ? //? [100, 149, 2, 255]
          [100, 149, 237, 255]
          : f.vendor === 1
            ? //? [0, 128, 128, 255]
            [50, 205, 50, 255]
            : [255, 172, 28, 255],
      opacity: 1,
      widthMinPixels: 4,
      // rounded: true,
      // trailLength: 180,
      currentTime: time,

      shadowEnabled: false,
      fadeTrail: false,
      visible: switch1,
    }),

 

    new GeoJsonLayer({
      id: "complaints",
      data: Complaints,
      filled: true,
      pointType: "icon",
      iconAtlas:
        'https://raw.githubusercontent.com/visgl/deck.gl-data/master/website/icon-atlas.png',
      iconMapping: 'https://raw.githubusercontent.com/visgl/deck.gl-data/master/website/icon-atlas.json',
      getIcon: () => ("marker"),
      getIconSize: 5,
      getIconColor: (d: any) => (d.properties.status === "true" ? [80, 200, 120, 255] : [220, 20, 60, 255]),
      getIconAngle: 0,
      iconSizeUnits: "meters",
      iconSizeScale: 3,
      iconSizeMinPixels: 6,
      pointRadiusMinPixels: 2,
      pointRadiusScale: 9,
      // getPointRadius: (f) => 11 - f.properties.scalerank,
      //getFillColor: (d:any)=>(d.properties.status==="true" ?[220, 20, 60, 255]:[34, 35,25,255]),
      // Interactive props
      pickable: true,
      autoHighlight: true,

      visible: round,
      onClick: (event) => {
        setActivePosition({
          lat: event.coordinate[1],
          lng: event.coordinate[0],
        });
        setClickInfo(event);
      },
    }),
    new GeoJsonLayer({
      id: "smh",
      data: sMH,
      stroked: true,
      filled: true,
      pointType: "circle+text",
      pickable: true,

      // getFillColor: [71, 135, 120, 255], "solid green"
      getFillColor: [255, 255, 255, 0],
      getLineColor: [71, 135, 120, 255],
      getText: (f) => f.properties.Id,

      getLineWidth: 0.5,
      getPointRadius: 1,
      onClick: (event) => {
        setActivePosition({
          lat: event.coordinate[1],
          lng: event.coordinate[0],
        });
        setClickInfo(event);
      },
    }),

    new GeoJsonLayer({
      id: "wmain",
      data: wMain,
      stroked: true,
      filled: true,
      pointType: "circle+text",
      pickable: true,
      opacity: 0.5,
      // getFillColor: [211, 211, 211, 200],
      // getLineColor: [70, 130, 180, 255],
      getFillColor: [211, 211, 211, 200],
      getLineColor: [31, 81, 255, 255],
      getText: (f) => f.properties.Id,

      getLineWidth: 0.2,
      getPointRadius: 3,
      getDashArray: [10, 8],
      dashJustified: true,
      dashGapPickable: true,
      extensions: [new PathStyleExtension({ dash: true })],

      onClick: (event) => {
        setActivePosition({
          lat: event.coordinate[1],
          lng: event.coordinate[0],
        });
        setClickInfo(event);
      },
    }),
    new GeoJsonLayer({
      id: "sgravity",
      data: sGravity,
      stroked: true,
      filled: true,
      pointType: "circle+text",
      pickable: true,
      opacity: 0.5,
      //getFillColor: [211, 211, 211, 200],
      //getLineColor: [71, 135, 120, 255],
      getFillColor: [211, 211, 211, 200],
      getLineColor: [50, 205, 50, 255],
      getText: (f) => f.properties.Id,

      getLineWidth: 0.2,
      getPointRadius: 3,
      getDashArray: [10, 8],
      dashJustified: true,
      dashGapPickable: true,
      extensions: [new PathStyleExtension({ dash: true })],

      onClick: (event) => {
        setActivePosition({
          lat: event.coordinate[1],
          lng: event.coordinate[0],
        });
        setClickInfo(event);
      },
    }),

    new GeoJsonLayer({
      id: "drain",
      data: Drain,
      stroked: true,
      filled: true,
      pointType: "circle+text",
      pickable: true,
      opacity: 0.5,
      getFillColor: [211, 211, 211, 200],
      getLineColor: [255, 127, 80, 255],
      getText: (f) => f.properties.Id,

      getLineWidth: 0.2,
      getPointRadius: 3,
      getDashArray: [10, 8],
      dashJustified: true,
      dashGapPickable: true,
      extensions: [new PathStyleExtension({ dash: true })],

      onClick: (event) => {
        setActivePosition({
          lat: event.coordinate[1],
          lng: event.coordinate[0],
        });
        setClickInfo(event);
      },
    }),
    new GeoJsonLayer({
      id: "photo",
      data: Photo,
      stroked: true,
      filled: true,
      pointType: "circle+text",
      pickable: true,

      getFillColor: [204, 85, 0, 255],
      getLineColor: [54, 69, 79, 255],
      // getText: (f) => f.properties.Id,

      getLineWidth: 0.5,
      getPointRadius: 3,
      visible: develop,
      onClick: (event) => {
        setActivePosition({
          lat: event.coordinate[1],
          lng: event.coordinate[0],
        });
        setClickInfo(event);
      },
    }),
    new GeoJsonLayer({
      id: "waterlateral",
      data: WaterLateral,
      stroked: true,
      filled: true,
      pointType: "circle+text",
      pickable: true,
      opacity: 0.5,
      getFillColor: [211, 211, 211, 200],
      getLineColor: [31, 81, 255, 255],
      getText: (f) => f.properties.Id,

      getLineWidth: 0.2,
      getPointRadius: 3,
      getDashArray: [10, 8],
      dashJustified: true,
      dashGapPickable: true,
      extensions: [new PathStyleExtension({ dash: true })],

      // onClick: (event) => {
      //   setActivePosition({
      //     lat: event.coordinate[1],
      //     lng: event.coordinate[0],
      //   });
      //   setClickInfo(event);
      // },
    }),
    new GeoJsonLayer({
      id: "sewerlateral",
      data: SewerLateral,
      stroked: true,
      filled: true,
      pointType: "circle+text",
      pickable: true,
      opacity: 0.5,
      getFillColor: [211, 211, 211, 200],
      getLineColor: [50, 205, 50, 255],
      getText: (f) => f.properties.Id,

      getLineWidth: 0.2,
      getPointRadius: 3,
      getDashArray: [10, 8],
      dashJustified: true,
      dashGapPickable: true,
      extensions: [new PathStyleExtension({ dash: true })],

      // onClick: (event) => {
      //   setActivePosition({
      //     lat: event.coordinate[1],
      //     lng: event.coordinate[0],
      //   });
      //   setClickInfo(event);
      // },
    }),
  ];

  const layers02 = [
    new TripsLayer({
      id: "historytrip",
      data: History_URL,
      getPath: (d: any) => d.path,
      getTimestamps: (d: any) => d.timestamps,
      getColor: (f) =>
        f.vendor === 0
          ? //? [31, 81, 255, 255]
          [100, 149, 237, 255]
          : f.vendor === 1
            ? //? [8, 143, 143, 255]
            [50, 205, 50, 255]
            : [255, 95, 31, 255],
      opacity: 1,
      widthMinPixels: 4,
      // rounded: true,
      // trailLength: 180,
      currentTime: time,

      shadowEnabled: false,
      fadeTrail: false,
      visible: switch2,
    }),
 
    new GeoJsonLayer({
      id: "historypoint",
      data: AIR_PORTS,
      // Styles
      filled: true,
      pointType: "circle",
      iconAtlas:
        "https://raw.githubusercontent.com/visgl/deck.gl-data/master/website/icon-atlas.png",
      iconMapping:
        "https://raw.githubusercontent.com/visgl/deck.gl-data/master/website/icon-atlas.json",
      getIcon: () => "marker",
      getIconSize: 5,
      getIconColor: (d: any) =>
        d.properties.status === "true"
          ? [80, 200, 120, 255]
          : [220, 20, 60, 255],
      getIconAngle: 0,
      iconSizeUnits: "meters",
      iconSizeScale: 3,
      iconSizeMinPixels: 6,
      pointRadiusMinPixels: 2,
      pointRadiusScale: 8,
      getFillColor: (d: any) =>
        d.properties.type === "water"
          ? [0, 0, 139, 255]
          : d.properties.type === "wastewater"
            ? [9, 121, 105, 255]
            : d.properties.type === "stormwater"
              ? [204, 85, 0, 255]
              : [113, 121, 126, 255],
      getText: (d: any) => d.properties.date,
      getTextColor: [0, 0, 0, 255],
      getTextSize: 32,
      // getPointRadius: (f) => 11 - f.properties.scalerank,
      //getFillColor: (d:any)=>(d.properties.status==="true" ?[220, 20, 60, 255]:[34, 35,25,255]),
      // Interactive props
      pickable: true,
      autoHighlight: true,
      visible: switch5,
      onClick: (event) => {
        //console.log(event);
        setActivePosition({
          lat: event.coordinate[1],
          lng: event.coordinate[0],
        });
        setClickInfo(event);
      },
    }),

    new GeoJsonLayer({
      id: "complaints",
      data: Complaints,
      filled: true,
      pointType: "icon",
      iconAtlas:
        'https://raw.githubusercontent.com/visgl/deck.gl-data/master/website/icon-atlas.png',
      iconMapping: 'https://raw.githubusercontent.com/visgl/deck.gl-data/master/website/icon-atlas.json',
      getIcon: () => ("marker"),
      getIconSize: 5,
      getIconColor: (d: any) => (d.properties.Status === "true" ? [80, 200, 120, 255] : [220, 20, 60, 255]),
      getIconAngle: 0,
      iconSizeUnits: "meters",
      iconSizeScale: 3,
      iconSizeMinPixels: 6,
      pointRadiusMinPixels: 2,
      pointRadiusScale: 9,
      // getPointRadius: (f) => 11 - f.properties.scalerank,
      //getFillColor: (d:any)=>(d.properties.status==="true" ?[220, 20, 60, 255]:[34, 35,25,255]),
      // Interactive props
      pickable: true,
      autoHighlight: true,

      visible: round,
      onClick: (event) => {
        setActivePosition({
          lat: event.coordinate[1],
          lng: event.coordinate[0],
        });
        setClickInfo(event);
      },
    }),

    new ScatterplotLayer({
      id: "circle-02",
      data: water,
      stroked: true,
      opacity: 0.8,
      getPosition: (d) => [d.lng, d.lat],
      getLineColor: [31, 81, 255, 255],
      getLineWidth: 2,
      getRadius: 5,
      getFillColor: [222, 49, 99, 255],
      getFilterValue: (d: any) => d.timestamps,
      filterRange: [
        Math.min(time, time) - 0.5,
        Math.min(time, time) + 0.5,
      ],
      extensions: [new DataFilterExtension({ filterSize: 1 })],
      visible: true,
    }),

    new ScatterplotLayer({
      id: "circle-03",
      data: wastewater,
      stroked: true,
      opacity: 0.8,
      getPosition: (d) => [d.lng, d.lat],
      getLineColor: [31, 81, 255, 255],
      getLineWidth: 2,
      getRadius: 5,
      getFillColor: [222, 49, 99, 255],
      getFilterValue: (d: any) => d.timestamps,
      filterRange: [
        Math.min(time, time) - 0.5,
        Math.min(time, time) + 0.5,
      ],
      extensions: [new DataFilterExtension({ filterSize: 1 })],
      visible: true,
    }),



    new ScatterplotLayer({
      id: "circle-04",
      data: wastewater,
      stroked: true,
      opacity: 0.8,
      getPosition: (d) => [d.lng, d.lat],
      getLineColor: [31, 81, 255, 255],
      getLineWidth: 2,
      getRadius: 5,
      getFillColor: [222, 49, 99, 255],
      getFilterValue: (d: any) => d.timestamps,
      filterRange: [
        Math.min(time, time) - 0.5,
        Math.min(time, time) + 0.5,
      ],
      extensions: [new DataFilterExtension({ filterSize: 1 })],
      visible: true,
    }),

    new GeoJsonLayer({
      id: "smh",
      data: sMH,
      stroked: true,
      filled: true,
      pointType: "circle+text",
      pickable: true,

      // getFillColor: [71, 135, 120, 255], "solid green"
      getFillColor: [255, 255, 255, 0],
      getLineColor: [71, 135, 120, 255],
      getText: (f) => f.properties.Id,

      getLineWidth: 0.5,
      getPointRadius: 1,
      onClick: (event) => {
        setActivePosition({
          lat: event.coordinate[1],
          lng: event.coordinate[0],
        });
        setClickInfo(event);
      },
    }),

    new GeoJsonLayer({
      id: "wmain",
      data: wMain,
      stroked: true,
      filled: true,
      pointType: "circle+text",
      pickable: true,
      opacity: 0.5,
      // getFillColor: [211, 211, 211, 200],
      // getLineColor: [70, 130, 180, 255],
      getFillColor: [211, 211, 211, 200],
      getLineColor: [31, 81, 255, 255],
      getText: (f) => f.properties.Id,

      getLineWidth: 0.2,
      getPointRadius: 3,
      getDashArray: [10, 8],
      dashJustified: true,
      dashGapPickable: true,
      extensions: [new PathStyleExtension({ dash: true })],

      onClick: (event) => {
        setActivePosition({
          lat: event.coordinate[1],
          lng: event.coordinate[0],
        });
        setClickInfo(event);
      },
    }),
    new GeoJsonLayer({
      id: "sgravity",
      data: sGravity,
      stroked: true,
      filled: true,
      pointType: "circle+text",
      pickable: true,
      opacity: 0.5,
      getFillColor: [211, 211, 211, 200],
      getLineColor: [50, 205, 50, 255],
      getText: (f) => f.properties.Id,

      getLineWidth: 0.2,
      getPointRadius: 3,
      getDashArray: [10, 8],
      dashJustified: true,
      dashGapPickable: true,
      extensions: [new PathStyleExtension({ dash: true })],

      onClick: (event) => {
        setActivePosition({
          lat: event.coordinate[1],
          lng: event.coordinate[0],
        });
        setClickInfo(event);
      },
    }),

    new GeoJsonLayer({
      id: "drain",
      data: Drain,
      stroked: true,
      filled: true,
      pointType: "circle+text",
      pickable: true,
      opacity: 0.5,
      getFillColor: [211, 211, 211, 200],
      getLineColor: [255, 127, 80, 255],
      getText: (f) => f.properties.Id,

      getLineWidth: 0.2,
      getPointRadius: 3,
      getDashArray: [10, 8],
      dashJustified: true,
      dashGapPickable: true,
      extensions: [new PathStyleExtension({ dash: true })],

      onClick: (event) => {
        setActivePosition({
          lat: event.coordinate[1],
          lng: event.coordinate[0],
        });
        setClickInfo(event);
      },
    }),
    new GeoJsonLayer({
      id: "photo",
      data: Photo,
      stroked: true,
      filled: true,
      pointType: "circle+text",
      pickable: true,

      getFillColor: [204, 85, 0, 255],
      getLineColor: [54, 69, 79, 255],
      // getText: (f) => f.properties.Id,

      getLineWidth: 0.5,
      getPointRadius: 3,
      visible: develop,
      onClick: (event) => {
        setActivePosition({
          lat: event.coordinate[1],
          lng: event.coordinate[0],
        });
        setClickInfo(event);
      },
    }),
    new GeoJsonLayer({
      id: "waterlateral",
      data: WaterLateral,
      stroked: true,
      filled: true,
      pointType: "circle+text",
      pickable: true,
      opacity: 0.5,
      getFillColor: [211, 211, 211, 200],
      getLineColor: [31, 81, 255, 255],
      getText: (f) => f.properties.Id,

      getLineWidth: 0.2,
      getPointRadius: 3,
      getDashArray: [10, 8],
      dashJustified: true,
      dashGapPickable: true,
      extensions: [new PathStyleExtension({ dash: true })],

      // onClick: (event) => {
      //   setActivePosition({
      //     lat: event.coordinate[1],
      //     lng: event.coordinate[0],
      //   });
      //   setClickInfo(event);
      // },
    }),
    new GeoJsonLayer({
      id: "sewerlateral",
      data: SewerLateral,
      stroked: true,
      filled: true,
      pointType: "circle+text",
      pickable: true,
      opacity: 0.5,
      getFillColor: [211, 211, 211, 200],
      getLineColor: [50, 205, 50, 255],
      getText: (f) => f.properties.Id,

      getLineWidth: 0.2,
      getPointRadius: 3,
      getDashArray: [10, 8],
      dashJustified: true,
      dashGapPickable: true,
      extensions: [new PathStyleExtension({ dash: true })],

      // onClick: (event) => {
      //   setActivePosition({
      //     lat: event.coordinate[1],
      //     lng: event.coordinate[0],
      //   });
      //   setClickInfo(event);
      // },
    }),
  ];

  function ImageById(id: string ) {
    //console.log(id);
    //const imagePaths = "originals/fa7ca1b7-ab77-4db3-92f7-3a4cca4584f3/pexels-davidmcbee-392031.jpg"
    const matchedPhotos = location.find((loc) => loc.id === id)?.photos ?? [];
    //console.log(matchedPhotos)

    // location.map((loc) => {
    //     if (loc.id === id) {
    //       console.log("location id matched")
    //       console.log(loc.photos.length);
    //     }

    //   })
    return (

    matchedPhotos.map((photo, index) => (
      <StorageImage 
      key={index}
      alt={`Photo ${index + 1}`} 
      path={photo} 
      width='600px' 
      height='400px' 
      />
    ))

    )
  }


  // function call_ClickInfo(){
  //   console.log(clickInfo)
  // }
 



  return (
    <>
      <div style={{ display: "flex", flexDirection: "row" }}>
        <input
          style={{ width: "450px", top: 5, right: 10 }}
          // width='1500px'
          type="range"
          min="0"
          max="60"
          step="1"
          value={time}
          onChange={(e) => {
            setTime(Number(e.target.value));
          }}
        />
        <Switch
          checked={running}
          onChange={handleChange_switch}
          inputProps={{ "aria-label": "controlled" }}
        />

        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <IconButton
            aria-label="delete"
            size="small"
            onClick={handleTimeMinus}
          >
            <ArrowBackIcon fontSize="inherit" />
          </IconButton>
          <IconButton aria-label="delete" size="small" onClick={handleTimePlus}>
            <ArrowForwardIcon fontSize="inherit" />
          </IconButton>
        </Stack>
      </div>
      <div>
        <button
          style={{
            position: "absolute",
            top: 0,
            left: 600,
            backgroundColor: "#000000f",
            // borderColor: "#555555",
            borderWidth: 0,
            borderRadius: 0,
            // fontWeight: "bold",
            fontSize: 12,
            width: 80,
            // marginTop: 200,
            // justifyContent: "flex-start",
          }}
        >
          <p
            style={{
              color: "#EE4B2B",
              fontWeight: "bold",
            }}
          >
            {formatTime(time)}({Math.floor(time)})
          </p>
        </button>
      </div>
      <APIProvider apiKey={API_KEY}>
        <div
          style={{
            height: "96%",
            display: "flex",
            flexDirection: "row",
            border: "3px solid rgba(220, 20, 60,0.6)",
          }}
        >
          {switch4 && (
            <div
              style={{
                height: "100%",
                width: "99.8%",
                border: "3px solid rgba(220, 20, 60,0.6)",
              }}
            >
              {[0].map((i) => {
                const isActive = activeMap === i;

                return (
                  <Map
                    key={i}
                    id={`map-${i}`}
                    mapId={MAP_IDS[i]}
                    disableDefaultUI={false}
                    gestureHandling={"greedy"}
                    mapTypeControl={true}
                    mapTypeControlOptions={{
                      style: google.maps.MapTypeControlStyle.DROPDOWN_MENU,
                    }}
                    onCameraChanged={isActive ? handleCameraChange : undefined}
                    onMouseover={() => setActiveMap(i)}
                    {...cameraState}
                  >
                    <DeckGlOverlay layers={layers01} />
                 
            
                  </Map>
                );
              })}
            </div>
          )}
          {switch3 && (
            <div
              style={{
                height: "100%",
                width: "99.8%",
                border: "3px solid rgba(220, 20, 60,0.6)",
              }}
            >
              {[1].map((i) => {
                const isActive = activeMap === i;

                return (
                  <>
                    <Map
                      key={i}
                      id={`map-${i}`}
                      mapId={MAP_IDS[i]}
                      disableDefaultUI={false}
                      gestureHandling={"greedy"}
                      mapTypeControl={true}
                      mapTypeControlOptions={{
                        style: google.maps.MapTypeControlStyle.DROPDOWN_MENU,
                      }}
                      fullscreenControl={true}
                      fullscreenControlOptions={{
                        position: google.maps.ControlPosition.LEFT_BOTTOM,
                      }}
                      onCameraChanged={
                        isActive ? handleCameraChange : undefined
                      }
                      onMouseover={() => setActiveMap(i)}
                      {...cameraState}
                    >
                      <DeckGlOverlay layers={layers02} />
                      {/*      {currentPosition && <Marker position={currentPosition} />} */}
                      {clickInfo && (
                        <InfoWindow
                          position={activePosition}
                          onCloseClick={handleInfoWindowClose}
                        >
                          {clickInfo.layer.id === "complaints" ? (
                            <div style={{ color: "blue", fontWeight: "bold" }}>
                              <h4>
                                Complaints <br />
                              </h4>
                              <p
                                style={{ color: "grey", fontWeight: "regular" }}
                              >
                                Date Created: {clickInfo.object.properties.date}
                                <br />
                                Complaint Detail:{" "}
                                {clickInfo.object.properties.description}
                                <br />
                                Address: {clickInfo.object.properties.person}
                                <br />
                                Status: {clickInfo.object.properties.status}
                                <br />
                                Report:{" "}
                                <a
                                  href={
                                    "https://washington-utilities-files.s3.us-east-2.amazonaws.com/complaint/" +
                                    clickInfo.object.properties.report
                                  }
                                  target="_blank"
                                >
                                  {clickInfo.object.properties.report}
                                </a>
                              </p>
                            </div>
                          ) : clickInfo.layer.id === "wmain" ? (
                            <div style={{ color: "blue", fontWeight: "bold" }}>
                              <h4>
                                Water Main <br />
                              </h4>
                              <p
                                style={{ color: "grey", fontWeight: "regular" }}
                              >
                                Diameter: {clickInfo.object.properties.DIAMETER}
                                <br />
                                Material: {clickInfo.object.properties.MATERIAL}
                                <br />
                                As-builts Drawing:{" "}
                                <a
                                  href={
                                    "https://washington-utilities-files.s3.us-east-2.amazonaws.com/drawings/" +
                                    clickInfo.object.properties.D1 +
                                    ".pdf"
                                  }
                                  target="_blank"
                                >
                                  {clickInfo.object.properties.D1}
                                </a>
                                &ensp;
                                <a
                                  href={
                                    "https://washington-utilities-files.s3.us-east-2.amazonaws.com/drawings/" +
                                    clickInfo.object.properties.D2 +
                                    ".pdf"
                                  }
                                  target="_blank"
                                >
                                  {clickInfo.object.properties.D2}
                                </a>
                                &ensp;
                                <a
                                  href={
                                    "https://washington-utilities-files.s3.us-east-2.amazonaws.com/drawings/" +
                                    clickInfo.object.properties.D3 +
                                    ".pdf"
                                  }
                                  target="_blank"
                                >
                                  {clickInfo.object.properties.D3}
                                </a>
                                &ensp;
                                <a
                                  href={
                                    "https://washington-utilities-files.s3.us-east-2.amazonaws.com/drawings/" +
                                    clickInfo.object.properties.D4 +
                                    ".pdf"
                                  }
                                  target="_blank"
                                >
                                  {clickInfo.object.properties.D4}
                                </a>
                                &ensp;
                                <a
                                  href={
                                    "https://storagefoldershazensa.blob.core.windows.net/washingtonparkpdf/" +
                                    clickInfo.object.properties.D5 +
                                    ".pdf"
                                  }
                                  target="_blank"
                                >
                                  {clickInfo.object.properties.D5}
                                </a>
                                <br />
                              </p>
                            </div>
                          ) : clickInfo.layer.id === "sgravity" ? (
                            <div style={{ color: "blue", fontWeight: "bold" }}>
                              <h4>
                                Gravity Sewer <br />
                              </h4>
                              <p
                                style={{ color: "grey", fontWeight: "regular" }}
                              >
                                Diameter: {clickInfo.object.properties.DIAMETER}
                                <br />
                                Material: {clickInfo.object.properties.PRJFACID}
                                <br />
                                As-builts Drawing:{" "}
                                <a
                                  href={
                                    "https://washington-utilities-files.s3.us-east-2.amazonaws.com/drawings/" +
                                    clickInfo.object.properties.D1 +
                                    ".pdf"
                                  }
                                  target="_blank"
                                >
                                  {clickInfo.object.properties.D1}
                                </a>
                                &ensp;
                                <a
                                  href={
                                    "https://washington-utilities-files.s3.us-east-2.amazonaws.com/drawings/" +
                                    clickInfo.object.properties.D2 +
                                    ".pdf"
                                  }
                                  target="_blank"
                                >
                                  {clickInfo.object.properties.D2}
                                </a>
                                <br />
                              </p>
                            </div>
                          ) : clickInfo.layer.id === "drain" ? (
                            <div style={{ color: "blue", fontWeight: "bold" }}>
                              <h4>
                                Storm Drain <br />
                              </h4>
                              <p
                                style={{ color: "grey", fontWeight: "regular" }}
                              >
                                Material: {clickInfo.object.properties.PRJFACID}
                                <br />
                                As-builts Drawing:{" "}
                                <a
                                  href={
                                    "https://washington-utilities-files.s3.us-east-2.amazonaws.com/drawings/Sheet " +
                                    clickInfo.object.properties.Drawing +
                                    ".pdf"
                                  }
                                  target="_blank"
                                >
                                  {clickInfo.object.properties.Drawing}
                                </a>
                                &ensp;
                                <a
                                  href={
                                    "https://washington-utilities-files.s3.us-east-2.amazonaws.com/drawings/Sheet " +
                                    clickInfo.object.properties.Drawing1 +
                                    ".pdf"
                                  }
                                  target="_blank"
                                >
                                  {clickInfo.object.properties.Drawing1}
                                </a>
                                <br />
                              </p>
                            </div>
                          ) : clickInfo.layer.id === "wcontrolvalve" ? (
                            <div style={{ color: "blue", fontWeight: "bold" }}>
                              <h4>
                                Control Valve <br />
                              </h4>
                              <p
                                style={{ color: "grey", fontWeight: "regular" }}
                              >
                                Facility ID:{" "}
                                {clickInfo.object.properties.FACILITYID}
                              </p>
                            </div>
                          ) : clickInfo.layer.id === "smh" ? (
                            <div style={{ color: "blue", fontWeight: "bold" }}>
                              <h4>
                                Sewer MH <br />
                              </h4>
                              <p
                                style={{ color: "grey", fontWeight: "regular" }}
                              >
                                Facility ID:{" "}
                                {clickInfo.object.properties.PRJFACID}
                                <br />
                                As-builts Drawing:{" "}
                                <a
                                  href={
                                    "https://washington-utilities-files.s3.us-east-2.amazonaws.com/drawings/" +
                                    clickInfo.object.properties.D1 +
                                    ".pdf"
                                  }
                                  target="_blank"
                                >
                                  {clickInfo.object.properties.D1}
                                </a>
                                &ensp;
                                <a
                                  href={
                                    "https://washington-utilities-files.s3.us-east-2.amazonaws.com/drawings/" +
                                    clickInfo.object.properties.D2 +
                                    ".pdf"
                                  }
                                  target="_blank"
                                >
                                  {clickInfo.object.properties.D2}
                                </a>
                                <br />
                              </p>
                            </div>
                          ) : clickInfo.layer.id === "photo" ? (
                            <div style={{ color: "blue", fontWeight: "bold" }}>
                              <p
                                style={{ color: "grey", fontWeight: "regular" }}
                              >
                                ID: {clickInfo.object.properties.Id}
                                <br />{" "}
                                <a
                                  href={
                                    "https://washington-utilities-files.s3.us-east-2.amazonaws.com/field-photos/" +
                                    clickInfo.object.properties.Name +
                                    ".png"
                                  }
                                  target="_blank"
                                >
                                  {clickInfo.object.properties.Name}
                                </a>
                                <br />
                                <a
                                  href={
                                    "https://washington-utilities-files.s3.us-east-2.amazonaws.com/field-photos/" +
                                    clickInfo.object.properties.File +
                                    ".mp4"
                                  }
                                  target="_blank"
                                >
                                  {clickInfo.object.properties.File}
                                </a>
                              </p>
                            </div>
                          ) : clickInfo.layer.id === "historypoint" ? (
                            <div style={{ color: "blue", fontWeight: "bold" }}>
                              <p
                                style={{ color: "grey", fontWeight: "regular" }}
                              >
                                ID: {clickInfo.object.properties.id}
                                <br />{" "}
                                Date: {clickInfo.object.properties.date}
                                <br />{" "}
                                Time: {clickInfo.object.properties.time}
                                <br />{" "}
                                Description: {clickInfo.object.properties.description}
                                <br />{" "}
                                Track: {clickInfo.object.properties.track}
                                <br />{" "}
                                Diameter: {clickInfo.object.properties.diameter}
                                <br />{" "}
                                Length: {clickInfo.object.properties.length}
                                <br />{" "}

                               {/* {call_ClickInfo()} */}


                              </p>
                              <View
                                as="div"
                                ariaLabel="View example"
                                backgroundColor="var(--amplify-colors-white)"
                                borderRadius="6px"
                                border="1px solid var(--amplify-colors-black)"
                                boxShadow="3px 3px 5px 6px var(--amplify-colors-neutral-60)"
                                color="var(--amplify-colors-blue-60)"
                                height="50rem"
                                maxWidth="100%"
                                padding="1rem"
                                width="200rem"
                                onClick={() => alert('🏔 What a beautiful <View>! 🔭')}
                              >
                                
                                {ImageById(clickInfo.object.properties.id)}

                              </View>
                              

                            </div>
                          ) : clickInfo.layer.id === "whydrant" ? (
                            <div style={{ color: "blue", fontWeight: "bold" }}>
                              <h4>
                                Hyrant <br />
                              </h4>
                              <p
                                style={{ color: "grey", fontWeight: "regular" }}
                              >
                                Manufacturer:{" "}
                                {clickInfo.object.properties.MANUFACTUR}
                              </p>
                            </div>
                          ) : (
                            <div style={{ color: "blue", fontWeight: "bold" }}>
                              <h4>
                                Complaints <br />
                              </h4>
                              <p
                                style={{ color: "grey", fontWeight: "regular" }}
                              >
                                Diameter (in): {clickInfo.object.properties.Id}
                              </p>
                            </div>
                          )}
                        </InfoWindow>
                      )}
                    </Map>
                  </>
                );
              })}
            </div>
          )}
        </div>
      </APIProvider>

      <div>
        <button
          style={{
            position: "absolute",
            top: 3,
            right: 3,
            backgroundColor: "#F8C8DC",
            borderColor: "#555555",
            borderWidth: 0,
            borderRadius: 0,
            // fontWeight: "bold",
            fontSize: 12,
            width: 300,
            // marginTop: 200,
            // justifyContent: "flex-start",
          }}
        >
          Washington Park Project {/* ({formatPhase(time)}) */} <br />
          <a
            href={
              "https://washington-utilities-files.s3.us-east-2.amazonaws.com/inspection-reports/" +
              Math.floor(time) +
              ".pdf"
            }
            target="_blank"
          >
            Daily CEI Report
          </a>
          <br />
        </button>
      </div>
      <div>
        <button
          style={{
            position: "absolute",
            top: 3,
            right: 5,
            width: 50,
            backgroundColor: "#F8C8DC",
            borderColor: "#555555",
            borderWidth: 0,
            borderRadius: 0,
            // fontWeight: "bold",
            fontSize: 12,
            // marginTop: 200,
            // justifyContent: "flex-start",
          }}
        >
          <a
            href={
              "https://hollywood-washington-park.s3.us-east-1.amazonaws.com/cost.png"
            }
            target="_blank"
          >
            Cost Tracking
          </a>
          <br />
        </button>
      </div>
      <div>
        <Button onClick={signOut} 
          style={{
            position: "absolute",
            bottom: 3,
            left: 5,
            width: 80,
            backgroundColor: "#f6f1f3",
            borderColor: "#555555",
            borderWidth: 0,
            borderRadius: 0,
            fontWeight: "bold",
            fontSize: 14,
          }}
        >
          Sign out
        </Button>
      </div>

      <div>
        <Button
          onClick={handleOpen1}
          style={{
            position: "absolute",
            top: 50,
            left: 100,
            // backgroundColor: "#F8C8DC",
            // borderColor: "#555555",
            // borderWidth: 0,
            // borderRadius: 0,
            fontWeight: "bold",
            color: "#36454F",
            fontSize: 18,
            // marginTop: 200,
            // justifyContent: "flex-start",
          }}
        >
          Control
        </Button>
        <Modal
          open={open1}
          onClose={handleClose1}
        // aria-labelledby="modal-modal-title"
        // aria-describedby="modal-modal-description"
        >
          <FormGroup
            style={{
              position: "absolute",
              top: 150,
              left: 15,
              background: "rgb(232, 241, 250)",
              margin: 0,
            }}
          >
            <FormControlLabel
              control={
                <Checkbox
                  checked={switch4}
                  onChange={handleSwitch4}
                  name="five"
                />
              }
              label="Schedule Pane"
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={switch3}
                  onChange={handleSwitch3}
                  name="six"
                />
              }
              label="Progress Pane"
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={round}
                  onChange={handleRoundChange}
                  name="one"
                />
              }
              label="Complaints"
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={develop}
                  onChange={handleDevelop}
                  name="two"
                />
              }
              label="Field Notes"
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={switch1}
                  onChange={handleSwtich1}
                  name="three"
                />
              }
              label="Schedule"
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={switch2}
                  onChange={handleSwitch2}
                  name="four"
                />
              }
              label="Progress"
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={switch5}
                  onChange={handleSwitch5}
                  name="five"
                />
              }
              label="History"
            />
          </FormGroup>
        </Modal>
      </div>



    </>
  );
};

export default App;

export function renderToDom(container: HTMLElement) {
  const root = createRoot(container);

  root.render(
    <React.StrictMode>
      <Authenticator>
        <App />
      </Authenticator>
    </React.StrictMode>
  );
}
