import {memo} from 'react';
import {edges, nodes, point} from '../core/walk';
import data from '../../data/transit.json';

export type XY = [number,number];
// Hand-drawn positions in illustration units. No geographic coordinates,
// operator artwork or downloaded map tiles are used.
export const geography:Record<string,XY>={
  DIS:[316,693], SUN:[290,565],ADM:[850,886], EXC:[918,814],HUH:[878,549],MKK:[817,417],KOT:[825,323],
  TAW:[890,216],SHT:[936,174],FOT:[978,141],UNI:[1027,110],TAP:[956,72],TWO:[866,65],FAN:[769,49],SHS:[672,48],
  LMC:[530,83],LOW:[609,18],KET:[555,858], HKU:[614,844], SYP:[664,842], SHW:[721,846], CEN:[785,862],
  WAC:[924,886],CAB:[994,854],TIH:[1053,827],FOH:[1078,774],NOP:[1148,753],QUB:[1230,747],
  TAK:[1280,779],SWH:[1338,801],SKW:[1390,844],HFC:[1458,882],CHW:[1458,968],
  WHA:[976,542],HOM:[922,505],YMT:[776,475],MOK:[774,418],PRE:[778,368],SKM:[764,318],
  LOF:[901,327],WTS:[971,319],DIH:[1046,311],CHH:[1125,331],KOB:[1186,374],NTK:[1232,401],
  KWT:[1279,445],LAT:[1334,485],YAT:[1365,550],TIK:[1459,490],WKS:[1295,64],MOS:[1256,109],
  HEO:[1211,143],TSH:[1157,161],SHM:[1106,180],CIO:[1050,206],STW:[975,236],CKT:[934,245],
  HIK:[955,282],KAT:[1098,399],SUW:[1024,409],TKW:[962,450],ETS:[828,604], AUS:[708,548],NAC:[639,414],
  MEF:[577,345],TWW:[440,299],KSR:[376,178],YUL:[292,133],LOP:[219,157],TIS:[144,139],SIH:[113,216],
  TUM:[120,290],HOK:[773,821],KOW:[662,544],OLY:[674,426],LAK:[532,340],TSY:[424,405],TUC:[71,802],
  TKO:[1522,471],LHP:[1613,557], HAH:[1589,419],POA:[1544,352],TST:[779,602],JOR:[777,541],
  SSP:[716,347],CSW:[666,339],LCK:[620,339],KWF:[547,279],KWH:[533,223],TWH:[469,231],TSW:[403,246],
  OCP:[933,1049],WCH:[857,1082],LET:[786,1125],SOH:[709,1149]
};

const mainland='M-480 -400H2340V840L1705 688L1655 572L1592 601L1554 540L1500 557L1476 541L1450 635L1393 636L1383 606L1352 616L1321 596L1328 566L1296 547L1302 520L1253 485L1238 500L1212 484L1228 464L1173 422L1160 439L1198 470L1192 477L1135 449L1108 464L1158 511L1152 518L1089 480L1063 500L1084 530L1054 559L1021 566L1004 588L982 574L938 581L945 592L905 595L892 618L851 639L832 631L817 653L793 646L767 656L740 647L719 637L706 624L724 595L700 586L687 598L645 584L602 572L590 530L610 504L581 469L591 436L541 409L514 378L470 381L442 341L396 341L383 314L344 333L289 339L257 375L183 394L125 361L81 391L-35 425L-280 645Z';
const island='M514 891L535 852L556 831L589 826L605 797L638 787L678 811L708 801L724 813L755 789L803 787L834 772L870 780L871 795L945 792L953 807L986 797L982 782L1018 770L1034 741L1053 730L1049 715L1087 705L1096 689L1138 688L1178 700L1211 681L1264 706L1306 733L1318 759L1364 749L1434 788L1401 811L1456 836L1502 873L1483 931L1527 963L1485 1022L1422 1044L1360 1071L1319 1054L1235 1133L1218 1082L1114 1100L1080 1157L980 1178L949 1113L880 1136L848 1102L805 1120L741 1074L682 1061L618 1090L570 1057L592 1013L551 997L533 934Z';
const other='M406 362L474 379L492 443L453 484L404 491L338 438L369 388Z M-360 924L-70 775L99 737L165 653L201 615L244 610L273 527L318 551L372 565L394 619L356 660L368 708L324 738L280 699L241 703L189 774L213 830L156 913L111 938L51 991L-154 1070Z M708 1093L798 1116L816 1163L758 1194L703 1176L660 1149Z';
const parkland='M750 1006Q735 957 800 933Q839 914 865 946T927 944Q984 925 1028 894T1110 866Q1174 812 1218 851T1305 916L1322 1017L1240 1072L1100 1055Q981 1017 922 1009L844 1067Z M507 946Q623 871 706 906T728 997L669 1042L577 1037Z M1320 415Q1356 409 1384 435L1402 492L1412 548Q1431 582 1405 610L1390 577L1391 524L1354 458Z M936 362Q996 350 1010 377T1034 415L1015 458L986 425L958 414Z M696 512L744 521L745 554L705 545Z M1004 818L1017 789L1045 772L1051 805L1034 829Z M750 576L765 561L772 574L768 597L747 597Z M837 462Q866 430 893 457L875 496L844 493Z M1190 380L1278 365L1321 383L1268 402Z M110 129L247 140L257 220L208 343L157 265Z M970 -10L1582 -10L1486 111L1424 356L1383 352L1317 191L1238 181L1125 269L1035 220Z M338 195L449 181L538 201L635 180L754 118L856 144L803 258L697 293L610 269L550 191Z';
const streets=[
  'M474 950Q568 824 697 828T901 819Q996 837 1078 738Q1120 715 1209 718Q1378 761 1462 880',
  'M474 977L574 872L651 859L720 867L813 896Q882 932 945 905L1008 863L1093 794L1194 776Q1317 758 1415 877',
  'M810 658L809 548L816 449L779 367L787 314L842 252L890 190L1068 80',
  'M562 399L671 455L719 460L726 543L730 598L766 621L825 618L870 575L856 535Q914 525 946 478L1075 377L1166 363Q1318 438 1350 519L1358 620',
  'M1283 414L1244 454L1131 389L1067 417L974 472L948 557L895 573L859 501L785 495L673 489',
  'M580 545L655 516L665 415L687 336L792 348L941 339L1090 345L1171 397L1267 469L1318 509L1408 467L1541 409',
  'M910 211L895 296L969 356L1031 474L999 570L952 594',
  'M37 292L323 225L429 306L672 296L817 336L891 372L942 398L989 392L1070 319L1145 315L1206 264',
  'M810 777L845 917L819 949Q812 1013 903 1084L982 1092L1082 961L1142 896L1163 772L1138 681',
  'M588 785L633 924L718 1005Q831 995 948 964L1135 938L1235 787L1265 699',
  'M833 538L900 522L1000 548L1084 469L1119 409L1171 369L1278 349L1398 339',
  'M642 237L716 332L749 372L758 524L803 573L876 550L948 569M935 428L1017 351',
];
function StreetPattern({id,angle}:{id:string;angle:number}) {
  return <pattern id={id} width="137" height="112" patternUnits="userSpaceOnUse" patternTransform={'rotate('+angle+')'}>
    <rect width="137" height="112" fill="#edefed"/>
    <path d="M0 0H137V112H0Z M29 0V68 M76 0V112 M115 39V112 M0 37H137 M0 68H137 M0 90H76 M47 68V112 M94 0V37 M0 15H29" fill="none" stroke="white" strokeWidth="3.1"/>
    <path d="M3 21h21v10H3ZM33 6h35v7H33ZM34 24h24v8H34ZM99 5h7v20h-7ZM117 8h14v21h-14ZM5 43h17v16H5ZM35 42h9v18h-9ZM51 47h18v13H51ZM85 44h24v6H85ZM82 74h24v10H82ZM119 81h12v25h-12ZM3 96h29v9H3ZM51 74h19v11H51Z" fill="#e4e7e5"/>
    <path d="M0 53H30M51 0V37M5 79H31M96 74V107M78 58H132" stroke="#fcfdfc" strokeWidth="1.5"/>
    <path d="M80 5h10v17H80ZM49 94h22v13H49Z" fill="#d6ebd5"/>
  </pattern>;
}
function Boat({x,y,rotate=0}:{x:number;y:number;rotate?:number}) {
  return <g transform={'translate('+x+' '+y+') rotate('+rotate+')'}><path d="M-9 -2l-17 -2M-9 1l-24 2" stroke="#fff" opacity=".76" strokeWidth="1.3" strokeLinecap="round"/>
    <path d="M-7 -3H3L8 0L3 3H-7Z" stroke="#77b7d9" fill="white"/><rect x="-5" y="-1.6" width="7" height="3.2" fill="#4ca4d5" rx=".5"/></g>;
}
export const Harbor=memo(function Harbor({rail}:{rail:boolean}) {
  return <>
    <defs>
      <StreetPattern id="isle-road" angle={-14}/><StreetPattern id="city-road" angle={9}/>
      <pattern id="trees" width="35" height="32" patternUnits="userSpaceOnUse">
        <path d="M3 10Q9 5 13 13T3 10M16 27Q21 17 29 24T16 27" fill="#afdcb4"/>
      </pattern>
      <clipPath id="land"><path d={mainland+island+other}/></clipPath>
    </defs>
    <rect x="-1000" y="-1500" width="4300" height="4200" fill="#b4def7"/>
    <path d={mainland+island+other} stroke="#cbe9f9" strokeWidth="10" fill="#edf1ef"/>
    <g clipPath="url(#land)">
      <path d={mainland+other} fill="url(#city-road)"/><path d={island} fill="url(#isle-road)"/>
      <path d="M805 602L890 398L1043 406L1053 500L964 613ZM1110 408L1261 302L1424 559L1373 624Z" fill="url(#isle-road)"/>
      <path d={parkland} fill="#c5e8c7"/><path d={parkland} fill="url(#trees)" opacity=".46"/>
      <g fill="none" strokeLinejoin="round">
        {streets.map((d,i)=><g key={i}><path d={d} stroke="#dfe2da" strokeWidth="7"/><path d={d} stroke={i%5===0?'#fdf4d7':'white'} strokeWidth="5.5"/></g>)}
      </g>
      {rail&&data.lines.map(l=><polyline key={l.name+l.direction} points={l.stops.map(s=>geography[s].join(',')).join(' ')}
        stroke="#9ea9b9" strokeWidth="2" strokeLinecap="round" fill="none" opacity=".5" strokeDasharray="2 4"/>)}
    </g>
    <g stroke="#f0f6f9" fill="none" strokeWidth="1.4" strokeDasharray="6 5">
      <path d="M780 790L788 652M866 782Q788 723 751 649M789 780Q1108 660 1060 549M1271 464Q1215 604 1128 703M593 837Q564 599 315 677"/>
    </g>
    <g fill="#f1f4f2" stroke="white" strokeWidth="1">
      <path d="M782 788V772H787V788ZM795 788V768H801V788ZM810 790V775H815V790ZM740 811L735 786L741 786L746 807ZM1138 693L1135 668L1143 668L1147 692ZM1221 693L1224 672L1231 674L1230 697Z"/>
      <path d="M725 632L715 651H720L731 633ZM739 644V674H744V643M756 642V685H763V646M805 645V659H809V643M937 588L948 607H954L944 588Z"/>
    </g>
    <Boat x={848} y={711} rotate={-42}/><Boat x={1083} y={625} rotate={143}/><Boat x={1244} y={574} rotate={15}/>
    <Boat x={613} y={651} rotate={60}/><Boat x={514} y={694} rotate={22}/><Boat x={469} y={538} rotate={-18}/>
  </>;
});
export const Neighborhood=memo(function Neighborhood(){
  const pts=new Map(nodes.map(n=>[n.id,n.x+','+n.y]));
  return <>
    <defs><StreetPattern id="neighborhood-road" angle={0}/></defs>
    <rect x="-1000" y="-720" width="3000" height="2100" fill="url(#neighborhood-road)"/>
    <path d="M-100 20H193Q221 20 221 62V148Q221 161 199 161H127Q84 161 84 214V296Q84 329 46 329H-100Z" fill="#bee5c5"/>
    <path d="M-73 50Q48 78 178 37L195 114Q49 85 19 275" stroke="#f6fbef" strokeWidth="8" fill="none"/>
    <path d="M-40 205Q-24 103 26 99T71 164L29 180L15 237Z" fill="#90ceeb"/>
    <path d="M-800 309H128L186 260L293 239L402 262L567 252L678 208L893 196L1600 258" stroke="#d4effb" strokeWidth="60" fill="none"/>
    <path d="M-800 309H128L186 260L293 239L402 262L567 252L678 208L893 196L1600 258" stroke="#a3daf7" strokeWidth="49" fill="none"/>
    <g fill="#e0e4f5" stroke="white" strokeWidth="6"><rect x="330" y="12" width="201" height="82" rx="7"/>
      <rect x="625" y="46" width="148" height="85" rx="7" fill="#f6dcdf"/></g>
    <path d="M689 66h22v14h14v20h-14v14h-22v-14h-15V80h15Z" fill="#df8292"/>
    <path d="M0 397H885M269 605V-80M580 37V496M-20 197H728" stroke="white" strokeWidth="11" fill="none"/>
    {edges.filter(e=>e.known&&e.kind!=='stairs').map(e=><g key={e.id}>
      <polyline points={pts.get(e.from)+' '+pts.get(e.to)} fill="none" stroke="#c9d1d8" strokeWidth="17"/>
      <polyline points={pts.get(e.from)+' '+pts.get(e.to)} fill="none" stroke="#fff" strokeWidth="14"/>
    </g>)}
    {edges.map(e=><path key={e.id} d={'M'+point(e.from)!.x+' '+point(e.from)!.y+' L'+point(e.to)!.x+' '+point(e.to)!.y}
      stroke={e.known?'#96a3b6':'#9c8380'} strokeDasharray={e.known && e.kind!=='stairs'?'2 5':'5 4'} strokeWidth="2.5"/>)}
    {Array.from({length:6},(_,i)=><path key={i} d={'M694 '+(315+i*7)+'h12'} stroke="#abb8c2" strokeWidth="3"/>)}
  </>;
});
