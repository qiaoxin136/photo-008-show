import { useMap } from "@vis.gl/react-google-maps";
import { useEffect, useMemo } from "react";

import { GoogleMapsOverlay } from "@deck.gl/google-maps/typed";

import type { LayersList } from "@deck.gl/core/typed";

export type DeckglOverlayProps = { layers?: LayersList };

/**
 * A very simple implementation of a component that renders a list of deck.gl layers
 * via the GoogleMapsOverlay into the <Map> component containing it.
 */
export const DeckGlOverlay = ({ layers }: DeckglOverlayProps) => {
  // the GoogleMapsOverlay can persist throughout the lifetime of the DeckGlOverlay

  const deck = useMemo(
    () =>
      
      new GoogleMapsOverlay({
        interleaved: true,
        getTooltip: ({ object, layer }) =>
          (object &&
          layer?.id === "complaints" && {
            html: `\
    <div >
    <h3><u>  Complaints</u></h3>
    
    Date Created: ${object.properties.date}<br>
    Complaint Detail: ${object.properties.detail}<br>
    Address: ${object.properties.Address}<br>
    Status: ${object.properties.Status}<br>
 
       
    </div>

`,
            style: {
              backgroundColor: "#FFFFFF",
              color: "#6F8FAF",
              fontSize: "12px",
              fontWeight: "regular",
              width: "300px",
            },
          })||
          (object &&
            layer?.id === "circle-02" && {
              html: `\
      <div >
      <h3><u>  Complaints</u></h3>
      Complaint ID: ${object.properties.timestamp}<br>
      
   
     
      </div>
  
  `,
              style: {
                backgroundColor: "#FFFFFF",
                color: "#6F8FAF",
                fontSize: "12px",
                fontWeight: "regular",
                width: "300px",
              },
            })||
          (object &&
            layer?.id === "photo" && {
              html: `\
          <div id="showup">
          Photo <br>
          <img src="https://washington-utilities-files.s3.us-east-2.amazonaws.com/field-photos/${object.properties.Name}.png" alt="Girl in a jacket" width="400" height="600"></img>
          
          </div>
      
      `,
              style: {
                backgroundColor: "#FFFFFF",
                color: "#DA70D6",
                fontSize: "15px",
                fontWeight: "bold",
                width: "150px",
              },
            }),
      }),
    []
  );
  //  console.log(deck);

  // add the overlay to the map once the map is available
  const map = useMap();
  useEffect(() => {
    deck.setMap(map);

    return () => deck.setMap(null);
  }, [deck, map]);

  // whenever the rendered data changes, the layers will be updated
  useEffect(() => {
    deck.setProps({ layers });
  }, [deck, layers]);
  // console.log(deck);

  // no dom rendered by this component
  return null;
};
