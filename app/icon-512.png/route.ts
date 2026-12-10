import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{width:"100%",height:"100%",display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",background:"#090909",borderRadius:"18%",border:"10px solid #d7ad54",color:"#f4ead2"}}>
        <svg width="333" height="236" viewBox="0 0 512 360">
          <path d="M95 260h322M125 210h262M160 160h192" stroke="#d7ad54" strokeWidth="20" strokeLinecap="round" fill="none"/>
          <path d="M170 115c0-45 38-78 86-78s86 33 86 78" fill="none" stroke="#d7ad54" strokeWidth="20" strokeLinecap="round"/>
        </svg>
        <div style={{fontFamily:"Georgia",fontSize:92+"px",letterSpacing:"8px",marginTop:"4%"}}>CB</div>
      </div>
    ),
    { ...size }
  );
}
