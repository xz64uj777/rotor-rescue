// Camera access follows the actual winch/sling state, not transient mesh visibility.
export function hookCameraAvailable({personWinch=false,timber=false,truckMission=false,cableDeploy=0,cableDown=false,hoist=0,aboard=false,emptyLength=0,emptyGoal=null,grounded=false,recoveringAircraft=false,brokenDrop=false}={}){
 if(recoveringAircraft||brokenDrop)return false;
 if(truckMission)return aboard||(!grounded&&(emptyLength>.001||emptyGoal>0));
 return (personWinch||timber)&&Boolean(cableDeploy>0||cableDown||hoist>0||(timber&&aboard));
}
export function cycleCameraView(current,previous,hookIndex,available){
 if(current===hookIndex)return (previous+1)%hookIndex;
 const next=current+1;
 return next===hookIndex&&available?hookIndex:next%hookIndex;
}
export function restoreFlightView(current,previous,hookIndex,available){
 return current===hookIndex&&!available?previous:current;
}
