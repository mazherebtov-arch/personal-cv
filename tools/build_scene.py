"""Build the editable inline SVG. Standard library only; no network or assets APIs."""
from pathlib import Path
import json
import math
import random

ROOT = Path(__file__).resolve().parents[1]
glyphs = json.loads((ROOT / 'assets/hanzi-paths.json').read_text(encoding='utf-8-sig'))

def glyph(letter, x, y, size, fill='#1D1D1D', opacity=1):
    return f'<path d="{glyphs[letter]}" transform="translate({x} {y}) scale({size/100})" fill="{fill}" opacity="{opacity}"/>'

rng = random.Random(41)
grain = ''.join(f'<circle cx="{rng.uniform(0,180):.2f}" cy="{rng.uniform(0,180):.2f}" r="{rng.uniform(.22,.72):.2f}" fill="{rng.choice(["#1d1d1d","#ffedc3"])}" opacity="{rng.uniform(.12,.32):.2f}"/>' for _ in range(620))

svg = r'''<svg id="studio-scene" class="scene" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid meet" role="img" aria-labelledby="scene-title scene-description">
<title id="scene-title">Рабочая комната Максима</title>
<desc id="scene-description">Рисованная комната с красной стеной. Молодой преподаватель в соломенной шляпе и чёрной одежде сидит у деревянного стола, пишет кистью иероглиф 学. Рядом винтажный компьютер, тёплая лампа, учебники, чай и карточки.</desc>
<style>
 .wall-fill{fill:var(--wall,#D92D2A)}
 .ink{stroke:#1D1D1D;stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round}
 .fine{fill:none;stroke:#1D1D1D;stroke-width:1.2;stroke-linecap:round;stroke-linejoin:round}
 .detail{fill:none;stroke:#493522;stroke-width:1;stroke-linecap:round}
</style>
<defs>
 <pattern id="grain" patternUnits="userSpaceOnUse" width="180" height="180">''' + grain + r'''</pattern>
 <pattern id="hatch" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(-25)"><path d="M0 0V7" stroke="#1d1d1d" stroke-width=".7" opacity=".23"/></pattern>
 <pattern id="straw" patternUnits="userSpaceOnUse" width="13" height="9" patternTransform="rotate(8)"><path d="M0 1H13M0 5H13M2 1V5M9 5V9" stroke="#73582c" stroke-width=".65" fill="none" opacity=".52"/></pattern>
 <pattern id="paper-grid" patternUnits="userSpaceOnUse" width="55" height="55"><path d="M0 0H55V55H0Z M27.5 0V55M0 27.5H55M0 0L55 55M55 0L0 55" fill="none" stroke="#ba6b51" stroke-width=".55" opacity=".43"/></pattern>
 <pattern id="screen-lines" patternUnits="userSpaceOnUse" width="3" height="4"><path d="M0 .5H3" stroke="#132a25" stroke-width=".6" opacity=".17"/></pattern>
 <linearGradient id="wall-shade" x2="0" y2="1"><stop stop-color="#4a141c" stop-opacity=".02"/><stop offset="1" stop-color="#63151a" stop-opacity=".23"/></linearGradient>
 <radialGradient id="wall-halo"><stop stop-color="#ffd27f" stop-opacity=".18"/><stop offset="1" stop-color="#ffd27f" stop-opacity="0"/></radialGradient>
 <linearGradient id="wood" x2=".15" y2="1"><stop stop-color="#c08b55"/><stop offset=".46" stop-color="#ab7345"/><stop offset="1" stop-color="#915a37"/></linearGradient>
 <linearGradient id="desktop" x2=".35" y2="1"><stop stop-color="#ce9c65"/><stop offset="1" stop-color="#b67a46"/></linearGradient>
 <linearGradient id="skin" x1="0" x2="1" y2=".4"><stop stop-color="#c17c55"/><stop offset=".45" stop-color="#e9af7e"/><stop offset="1" stop-color="#f1bf8f"/></linearGradient>
 <radialGradient id="lamp-pool"><stop stop-color="var(--light, #f5c96f)" stop-opacity=".8"/><stop offset="1" stop-color="var(--light, #f5c96f)" stop-opacity="0"/></radialGradient>
 <radialGradient id="crt-glow"><stop stop-color="#c6dfbd" stop-opacity=".46"/><stop offset="1" stop-color="#b0d3ac" stop-opacity="0"/></radialGradient>
 <linearGradient id="crt" x2=".25" y2="1"><stop stop-color="#829b7d"/><stop offset="1" stop-color="#c7d4a2"/></linearGradient>
 <linearGradient id="hat" x2=".6" y2="1"><stop stop-color="#e0c384"/><stop offset=".55" stop-color="#c6a260"/><stop offset="1" stop-color="#a87f41"/></linearGradient>
 <linearGradient id="beam" x2=".1" y2="1"><stop stop-color="var(--light, #f5c96f)" stop-opacity=".42"/><stop offset="1" stop-color="var(--light, #f5c96f)" stop-opacity="0"/></linearGradient>
 <clipPath id="hat-clip"><path d="M733 348 Q779 309 837 257 Q854 247 864 262 Q911 298 972 339 Q895 370 733 348Z"/></clipPath>
 <clipPath id="face-clip"><path d="M810 359 Q831 339 864 347 Q895 352 902 376 L908 409 Q905 431 886 447 Q875 456 861 452 Q832 443 823 421 L813 398Z"/></clipPath>
 <clipPath id="torso-clip"><path d="M839 450 Q860 444 879 450 L917 466 Q947 477 949 514 L947 631 Q902 663 810 641 L801 511 Q804 475 839 450Z"/></clipPath>
 <symbol id="screw" viewBox="0 0 8 8"><circle cx="4" cy="4" r="2.4" fill="#65543a" stroke="#342b22" stroke-width=".7"/><path d="M2.5 4H5.5" stroke="#bfa778" stroke-width=".7"/></symbol>
 <symbol id="key" viewBox="0 0 14 9"><path d="M1 1H12L13 7H0Z" fill="#d7cba4" stroke="#514b36" stroke-width=".8"/><path d="M3 3H6" stroke="#7f795b" stroke-width=".6"/></symbol>
</defs>
<!-- Room: broad empty side areas remain available for the MAXIM.OS interface. -->
<rect class="wall-fill" width="1600" height="1600"/>
<rect width="1600" height="1600" fill="url(#wall-shade)"/>
<ellipse cx="1020" cy="510" rx="485" ry="420" fill="url(#wall-halo)"/>
<rect id="floor" x="0" y="744" width="1600" height="1000" fill="#a92929"/>
<rect id="wall-bottom-shade" y="744" width="1600" height="1000" fill="url(#wall-shade)"/>
<path id="floor-line" d="M0 744H1600" stroke="#781d23" stroke-width="2" opacity=".42"/>
<g id="wall-props">
 <!-- A small original pinboard: travel sketches, learning cards and a timetable. -->
 <path d="M574 281L724 274L730 403L579 410Z" fill="#6f3428" opacity=".25" transform="translate(6 7)"/>
 <path d="M570 276L723 269L730 402L576 409Z" fill="#9d6d47" class="ink"/>
 <path d="M579 283L715 277L720 395L585 401Z" fill="#bd9360" stroke="#453329" stroke-width="1.3"/>
 <path d="M579 283L715 277L720 395L585 401Z" fill="url(#grain)"/>
 <g transform="rotate(-6 616 320)"><path d="M588 293H643V345H588Z" fill="#f0dfbb" stroke="#70563a" stroke-width=".7"/>
 <path d="M592 298H639V331H592Z" fill="#869a7c"/><path d="M592 330L603 307L615 322L624 302L638 330Z" fill="#354d43"/>
 <path d="M596 327L604 313M621 320L625 309" stroke="#a7b89a" stroke-width="1.2"/><path d="M604 338H628" class="detail"/></g>
 <path d="M652 291L711 293L708 329L650 327Z" fill="#e8cd92" stroke="#937347" stroke-width=".7"/>
 <path d="M657 302H697M657 309H703M657 316H686" stroke="#866c4a" stroke-width="1.1"/>
 <circle cx="678" cy="295" r="3" fill="#bb4331" stroke="#613425" stroke-width=".8"/>
 <g transform="rotate(5 681 361)"><path d="M651 338H711V388H651Z" fill="#e3d5b0" stroke="#816543" stroke-width=".8"/>
 <path d="M658 351H704M658 359H704M658 367H704M667 347V379M678 347V379M690 347V379" stroke="#b3a184" stroke-width=".6"/>
 <path d="M671 362L676 366L684 355" fill="none" stroke="#ad4331" stroke-width="1.6"/>
 <path d="M666 338L690 338L689 345L667 345Z" fill="#caa36d" opacity=".8"/></g>
 <path d="M591 355L636 352L640 389L595 393Z" fill="#e6b75f" stroke="#967247" stroke-width=".7"/>
 <path d="M601 365L629 362M600 372L630 369M602 380L621 378" stroke="#745c3a" stroke-width="1"/>
 <circle cx="608" cy="356" r="2.6" fill="#9f3e2e"/>
 <!-- A hanging brass frame and a modest wall shelf. -->
 <path d="M1081 302L1111 284L1142 302" class="fine" opacity=".65"/>
 <circle cx="1111" cy="283" r="2" fill="#6f2b25"/>
 <path d="M1070 301H1150V405H1070Z" fill="var(--gold, #C9A24A)" class="ink"/>
 <path d="M1077 309H1143V398H1077Z" fill="#e9d6ad" stroke="#70492e" stroke-width="1"/>
 <path d="M1085 368Q1097 346 1107 366Q1115 331 1135 367V386H1085Z" fill="#768570" opacity=".8"/>
 <path d="M1087 380Q1110 374 1135 381" fill="none" stroke="#c3ac7b" stroke-width="2"/>
 <circle cx="1126" cy="328" r="8" fill="#b75234"/>
 <path d="M1078 310H1142V396H1078Z" fill="url(#grain)"/>
 <path d="M754 228H952L949 239H758Z" fill="#815034" class="ink"/>
 <path d="M778 240V252M922 240V252" stroke="#612d26" stroke-width="4"/>
 <g transform="rotate(-4 790 207)"><path d="M779 186H793V227H779Z" fill="#e0c58d" class="ink"/><path d="M782 193H790M783 218H791" class="detail"/></g>
 <path d="M797 179H809V227H797Z" fill="#4d6257" class="ink"/><path d="M811 184H826V227H811Z" fill="#bd784b" class="ink"/>
 <path d="M814 191H822M814 218H822" stroke="#e6c69b" stroke-width="1.4"/>
 <path d="M831 214Q839 205 852 213L850 227H834Z" fill="#d1b480" class="ink"/>
 <path d="M842 211V188M842 197Q824 196 830 184Q842 185 842 197M843 201Q860 198 856 187Q844 190 843 201" fill="#5d7051" stroke="#34382d" stroke-width="1.5"/>
 <path d="M895 207H926L922 228H899Z" fill="#b97543" class="ink"/>
 <path d="M909 208Q888 192 895 177Q911 178 909 208M911 205Q914 180 929 183Q933 198 911 205M908 199Q899 175 909 168Q923 178 908 199" fill="#69764c" stroke="#353f2b" stroke-width="1.7"/>
</g>
<g id="wall-calligraphy" fill="#d9b571" opacity=".53">
 <path d="M1215 299V407M1247 299V407M1215 299H1223M1239 299H1247M1215 407H1223M1239 407H1247" fill="none" stroke="#d9b571" stroke-width=".8"/>
''' + glyph('学',1219,310,24,'#e2bc75') + glyph('习',1219,345,24,'#e2bc75') + r'''
 <path d="M1223 386H1239V400H1223Z" fill="#a72827" stroke="#dbab62" stroke-width="1"/>
 <path d="M1227 389V397M1231 389V397M1235 389V397M1227 393H1235" stroke="#dbab62" stroke-width=".65"/>
</g>
<g id="studio">
<ellipse id="ground-shadow" cx="911" cy="840" rx="395" ry="40" fill="#591b22" opacity=".28"/>
<path d="M580 841Q851 828 1251 846" fill="none" stroke="#eb9870" stroke-width="1" opacity=".18"/>
<!-- Chair and the seated lower body sit behind the desktop. -->
<g id="chair" class="ink">
 <path d="M777 567Q768 550 751 559Q743 565 747 588L780 691L873 693L856 675L800 671Z" fill="#45423a"/>
 <path d="M762 576L786 659Q791 671 804 673" fill="none" stroke="#807660" stroke-width="2"/>
 <path d="M779 693Q821 714 891 694L889 711Q825 728 782 708Z" fill="#80744f"/>
 <path d="M789 711L775 836L788 838L811 716M868 715L893 838H906L888 709" fill="#656047"/>
 <path d="M788 814L893 815" fill="none"/>
</g>
<g id="legs" class="ink">
 <path d="M822 628Q889 624 926 654Q960 678 951 713Q943 741 926 769L930 812L900 818L889 775L906 706Q875 694 835 689Q805 670 822 628Z" fill="#242727"/>
 <path d="M837 682Q872 691 889 712L861 764L839 815L806 809L817 758L837 719L814 697Z" fill="#30312f"/>
 <path d="M902 704Q918 712 928 703M838 718L854 722M818 785L843 791M895 789L924 789" fill="none" stroke="#555249" stroke-width="2"/>
 <path d="M831 693Q854 697 866 711M914 721L907 765M836 747L821 779" fill="none" stroke="#151a1b" stroke-width="2"/>
 <path d="M806 804L840 810L839 829Q825 842 781 838Q771 833 782 825L800 819Z" fill="#cbbd98"/>
 <path d="M781 838Q808 845 839 832V841Q803 850 779 843Z" fill="#625b49"/>
 <path d="M899 809L930 807Q934 821 953 826Q971 831 969 840Q946 850 905 837Z" fill="#cbbd98"/>
 <path d="M906 837Q944 846 969 839V846Q942 857 906 844Z" fill="#625b49"/>
 <path d="M808 820L828 823M804 824L822 827M919 818L935 821M924 823L940 826" stroke="#554e3f" stroke-width="1.5"/>
</g>
<g id="furniture">
 <g id="desk-base" class="ink">
 <path d="M586 679L613 679L603 854L586 854Z" fill="#805035"/>
 <path d="M1210 680L1233 680L1243 853H1225Z" fill="#69402f"/>
 <path d="M599 755L1220 755L1221 768L599 768Z" fill="#633c2c"/>
 <path d="M1101 687L1207 680L1212 827L1100 835Z" fill="#805034"/>
 <path d="M1110 704L1197 699L1200 733L1110 738Z" fill="#a46a3d"/>
 <path d="M1110 746L1201 741L1204 777L1110 783Z" fill="#a46a3d"/>
 <path d="M1110 792L1205 786L1207 818L1110 825Z" fill="#996039"/>
 <path d="M1152 718L1166 717M1153 760L1166 759M1153 803L1168 802" stroke="#3d3125" stroke-width="3"/>
 <path d="M1152 716L1165 715M1153 758L1166 757M1153 801L1167 800" stroke="#c7a363" stroke-width="2.3"/>
 <path d="M1100 833L1100 855H1115L1120 833M1190 826L1196 851H1210L1206 825" fill="#6e442e"/>
 </g>
 <!-- A generous warm wooden desktop, with imperfect edges and fine grain. -->
 <g id="desktop" class="ink">
 <path d="M611 599Q900 597 1229 602L1292 667L551 668Z" fill="url(#desktop)"/>
 <path d="M551 668Q918 665 1292 667L1290 688Q900 692 553 687Z" fill="#885134"/>
 <path d="M557 674Q946 678 1287 673" fill="none" stroke="#d99b5d" stroke-width="1.1"/>
 <path d="M565 686L1283 688L1274 705L576 701Z" fill="#9c633c"/>
 <path d="M561 661Q866 658 1277 662M586 644Q795 638 1016 643M688 620Q852 616 1001 620M1140 622Q1194 621 1236 632" fill="none" stroke="#7e4d2f" stroke-width="1" opacity=".65"/>
 <path d="M628 652Q721 648 760 651M1116 657Q1144 653 1167 657M1005 682L1070 683M579 679L645 680" fill="none" stroke="#d5a46d" stroke-width=".8"/>
 <path d="M1163 638Q1173 632 1189 638Q1191 644 1178 643Q1167 644 1163 638Z" fill="none" stroke="#946039" stroke-width="1.1"/>
 <path d="M647 670L648 687M1044 670L1043 688M1239 669L1240 687" stroke="#5e3c2a" stroke-width="1"/>
 </g>
</g>
<!-- Torso and head remain editable SVG groups. -->
<g id="character-scale">
<g id="breathing">
 <g id="torso" class="ink">
 <path d="M839 450Q860 444 879 450L917 466Q947 477 949 514L947 631Q902 663 810 641L801 511Q804 475 839 450Z" fill="#272a29"/>
 <path d="M839 450Q823 476 823 507L829 637Q872 653 914 640L947 631Q902 663 810 641L801 511Q804 475 839 450Z" fill="#1d2223" stroke="none"/>
 <path d="M911 475Q893 498 900 531L918 600L928 632" fill="none" stroke="#55534b" stroke-width="1.7"/>
 <path d="M822 476Q836 468 848 471M831 551L831 586M824 611Q843 625 864 620M892 633L919 625M816 637Q878 661 944 631" fill="none" stroke="#505049" stroke-width="1.4"/>
 <path d="M803 503Q794 528 801 565L804 604Q822 620 848 614L857 589L832 576L836 521Z" fill="#292c2a"/>
 <path d="M805 584Q819 593 842 588L851 607Q827 622 805 609Z" fill="#1b2021"/>
 <path d="M807 593Q822 601 846 599" fill="none" stroke="#5b574c" stroke-width="1.2"/>
 </g>
 <g id="head">
  <path d="M840 424L837 452Q852 471 877 465L882 439Z" fill="url(#skin)" class="ink"/>
  <path d="M843 433Q855 452 877 450L877 460Q856 466 841 450Z" fill="#b77453" stroke="none"/>
  <path d="M830 448Q847 469 878 460L883 467Q850 481 829 454Z" fill="#151c1e" class="ink"/>
  <!-- Face silhouette, close-cropped hair, straight brows and a long nose
       are based on the supplied portrait rather than an invented avatar. -->
  <path d="M810 359Q831 339 864 347Q895 352 902 376L908 409Q905 431 886 447Q875 456 861 452Q832 443 823 421L813 398Z" fill="url(#skin)" class="ink"/>
  <path d="M811 363Q821 350 836 352Q823 377 833 410Q835 438 862 449Q837 442 824 421L813 398Z" fill="#c78960" clip-path="url(#face-clip)" stroke="none"/>
  <path d="M823 394Q814 381 808 391Q805 404 815 413L825 413" fill="#d89a6b" class="ink"/>
  <path d="M815 397Q820 395 820 405L817 407" class="fine" stroke="#8d5942"/>
  <path d="M814 385L811 362Q814 344 835 340Q868 332 889 350Q900 359 899 374L889 367L885 358Q854 365 831 358L824 381L821 394Z" fill="#45372d" class="ink"/>
  <path d="M818 365L824 353M825 362L830 348M833 358L838 345M841 358L846 344M849 357L852 344M859 357L861 345M867 357L869 347M876 358L877 350M884 363L884 354" stroke="#796047" stroke-width="1.2"/>
  <path d="M836 377Q846 372 856 377M873 376Q884 371 893 376" fill="none" stroke="#5e3d2c" stroke-width="3.4" stroke-linecap="round"/>
  <g id="eyes">
   <path d="M836 386Q845 379 855 386Q847 393 838 388Z" fill="#f4e1bd" stroke="#5d3e2e" stroke-width="1.2"/>
   <path d="M873 385Q881 379 891 385Q884 391 875 388Z" fill="#f4e1bd" stroke="#5d3e2e" stroke-width="1.2"/>
   <ellipse cx="848" cy="385.5" rx="3.2" ry="4" fill="#675a35"/><ellipse cx="884" cy="385" rx="3.2" ry="3.8" fill="#675a35"/>
   <ellipse cx="849" cy="386" rx="1.7" ry="2.7" fill="#292c26"/><ellipse cx="885" cy="385.4" rx="1.7" ry="2.6" fill="#292c26"/>
   <circle cx="849.7" cy="384.3" r=".8" fill="#ffedcd"/><circle cx="885.7" cy="383.9" r=".8" fill="#ffedcd"/>
  </g>
  <path d="M867 383L866 397Q864 403 871 405L878 404" fill="none" stroke="#aa704b" stroke-width="1.4" stroke-linecap="round"/>
  <path d="M872 405L877 404" stroke="#75513a" stroke-width="1.1" stroke-linecap="round"/>
  <path d="M852 422Q866 417 882 421Q870 425 856 423" fill="#b66f56" stroke="#8e5742" stroke-width="1"/>
  <path d="M856 422Q868 423 880 421" fill="none" stroke="#674836" stroke-width="1.3" stroke-linecap="round"/>
  <path d="M858 434Q869 438 880 432M838 398L845 400M885 397L892 397" fill="none" stroke="#b47b56" stroke-width="1"/>
  <path d="M827 418Q834 431 841 433M889 432L884 437" fill="none" stroke="#9d6b4c" stroke-width=".8"/>
  <!-- A woven conical hat, derived from the China photo. -->
  <g id="straw-hat" class="ink">
   <path d="M736 350Q850 369 972 339Q964 355 920 364Q819 381 740 360Z" fill="#806132"/>
   <path d="M733 348Q779 309 837 257Q854 247 864 262Q911 298 972 339Q895 370 733 348Z" fill="url(#hat)"/>
   <path d="M733 348Q779 309 837 257Q854 247 864 262Q911 298 972 339Q895 370 733 348Z" fill="url(#straw)" stroke="none"/>
   <g clip-path="url(#hat-clip)" fill="none" stroke="#73562b" stroke-width=".9" opacity=".7">
''' 
for i in range(22):
    x = 730 + i*12
    svg += f'<path d="M850 253Q{(850+x)/2:.0f} 312 {x} 359"/>'
for y in range(279,354,9):
    width=(y-253)*1.25
    svg += f'<path d="M{850-width:.0f} {y}Q853 {y+20} {850+width:.0f} {y-2}"/>'
svg += r'''
   </g>
   <path d="M736 346Q852 366 969 338" fill="none" stroke="var(--gold, #C9A24A)" stroke-width="3.5"/>
   <path d="M737 350Q842 372 967 343" fill="none" stroke="#58482b" stroke-width="1.3"/>
   <path d="M809 363Q816 412 841 443Q850 450 862 445" fill="none" stroke="#4b4131" stroke-width="1.1"/>
   <path d="M916 357Q909 422 862 445" fill="none" stroke="#6e5335" stroke-width=".9"/>
   <path d="M859 445L862 453L866 447" fill="none" stroke="#5d4732" stroke-width="1"/>
  </g>
 </g>
</g>
</g>
<!-- Objects are independent groups, so changing furniture never flattens the art. -->
<g id="desktop-objects">
 <ellipse cx="716" cy="626" rx="99" ry="14" fill="#5d412d" opacity=".24"/>
 <g id="computer" class="ink">
  <path d="M641 584L661 611L759 609L767 593Z" fill="#817e5c"/>
  <path d="M681 565L683 600L739 600L741 563Z" fill="#aaa786"/>
  <path d="M689 577L689 592L731 592L733 575" fill="#7d8063"/>
  <path d="M618 435Q623 428 634 428L765 431L779 443L780 571L765 586L627 581L615 566Z" fill="#8c8b6a"/>
  <path d="M616 434Q686 431 761 435L765 577L622 574Q614 512 616 434Z" fill="#c9c39b"/>
  <path d="M628 449Q689 444 747 450L749 551Q689 560 630 551Q625 500 628 449Z" fill="#666c50"/>
  <path d="M636 456Q690 452 739 456L741 544Q692 551 637 544Q632 498 636 456Z" fill="url(#crt)" stroke="#303c30" stroke-width="2"/>
  <path d="M638 458Q686 455 736 458" fill="none" stroke="#d2ddb3" stroke-width="1"/>
  <path d="M639 461L738 462L739 542L639 542Z" fill="url(#screen-lines)" stroke="none"/>
  <!-- A quiet learning window on the CRT. -->
  <path d="M649 470H725V531H649Z" fill="#cdd4a8" stroke="#4d634b" stroke-width="1"/>
  <path d="M649 470H725V479H649Z" fill="#60775b" stroke="none"/>
  <circle cx="719" cy="474" r="1.7" fill="#d4d7aa" stroke="none"/>
  <path d="M655 474H681" stroke="#c0caa0" stroke-width="1"/>
''' + glyph('学',656,483,35,'#455b44') + r'''
  <path d="M698 490H719M698 496H713M698 507H719M698 513H717M655 524H700" stroke="#687e5d" stroke-width="1.1"/>
  <path id="screen-caret" d="M703 520V526" stroke="#40553e" stroke-width="1.4"/>
  <path d="M633 562H657M633 566H657" stroke="#777a57" stroke-width="1"/>
  <circle cx="742" cy="564" r="3.5" fill="#8e9b69" stroke="#566145" stroke-width=".9"/>
  <circle cx="731" cy="564" r="1.7" fill="#668857" stroke="none"/>
  <path d="M765 448L773 452V550L768 555M768 461V531M771 464V528" stroke="#555c46" stroke-width="1" fill="none"/>
  <path d="M623 439L622 464M628 574L642 575M750 439L757 440" stroke="#e5d9af" stroke-width="1.2" fill="none"/>
  <path d="M737 599Q798 600 782 623Q780 629 791 634" fill="none" stroke="#292c26" stroke-width="2"/>
 </g>
 <ellipse id="screen-glow" cx="730" cy="516" rx="121" ry="116" fill="url(#crt-glow)" opacity=".22" pointer-events="none"/>
 <g id="keyboard" class="ink">
  <path d="M654 615L808 616L839 646L636 646Z" fill="#8f8c6a"/>
  <path d="M655 612L807 614L834 640L638 638Z" fill="#c0b68b"/>
'''
for row in range(3):
    for col in range(12):
        svg += f'<use href="#key" x="{656+col*12-row*4}" y="{617+row*6}" width="12" height="6.5"/>'
svg += r'''
  <path d="M694 636L760 637L763 640L691 639Z" fill="#ddd1a5" stroke="#58533d" stroke-width=".8"/>
 </g>
 <g id="mouse" class="ink"><path d="M852 628Q862 619 872 624L881 637Q879 645 865 644Q852 641 852 628Z" fill="#c4bb91"/>
 <path d="M861 624L867 632M858 633Q867 628 875 632" fill="none" stroke="#726e52" stroke-width="1"/>
 <path d="M858 622Q841 606 817 609" fill="none" stroke="#33372c" stroke-width="1.5"/></g>
 <!-- Study books, each with its own binding and paper block. -->
 <g id="books" class="ink">
  <path d="M1158 610L1237 609L1256 625L1172 627Z" fill="#523d31"/>
  <path d="M1172 627L1256 625V637L1172 641Z" fill="#e2cda2"/>
  <path d="M1158 610L1172 627V641L1157 626Z" fill="#a13b2c"/>
  <path d="M1172 641L1256 637L1257 641L1172 645L1156 630V626Z" fill="#a13b2c"/>
  <path d="M1178 631L1249 628M1181 635L1249 632" stroke="#a38b65" stroke-width=".8"/>
  <path d="M1165 589L1229 587L1250 605L1180 610Z" fill="#57675a"/>
  <path d="M1180 610L1250 605L1251 617L1180 622Z" fill="#e4d1aa"/>
  <path d="M1165 589L1180 610V622L1164 603Z" fill="#536459"/>
  <path d="M1181 612L1246 608M1182 617L1246 613" stroke="#a38b65" stroke-width=".7"/>
  <path d="M1170 585L1224 583L1246 597L1184 601Z" fill="#d4b56d"/>
  <path d="M1184 601L1246 597V605L1184 609Z" fill="#e7d5ae"/>
  <path d="M1170 585L1184 601V609L1169 594Z" fill="#b48c47"/>
  <path d="M1194 590L1217 589" stroke="#6d5939" stroke-width="1.3"/>
 </g>
 <!-- Inkstone, ceramic brush cup and a little seal. -->
 <g id="writing-tools" class="ink">
  <path d="M1102 622Q1123 613 1138 622L1140 637Q1122 646 1101 636Z" fill="#333936"/>
  <ellipse cx="1120" cy="623" rx="18" ry="7" fill="#62644f"/>
  <ellipse cx="1121" cy="623" rx="12" ry="4" fill="#202c2c" stroke="#404b40" stroke-width=".8"/>
  <path d="M1228 555L1260 554L1256 591Q1244 597 1233 590Z" fill="#c1b98b"/>
  <ellipse cx="1244" cy="554" rx="16" ry="4.5" fill="#4d5140"/>
  <path d="M1238 578L1247 582L1253 575M1235 565L1240 570L1249 566" stroke="#67745b" stroke-width="1.6" fill="none"/>
  <path d="M1238 556L1229 515M1245 555L1248 507M1251 554L1262 521" stroke="#4c3a2c" stroke-width="4"/>
  <path d="M1238 556L1229 515M1245 555L1248 507M1251 554L1262 521" stroke="#d1a15b" stroke-width="2"/>
  <path d="M1229 515L1226 505M1248 507L1249 498M1262 521L1265 513" stroke="#2c3330" stroke-width="3"/>
  <path d="M1151 647L1164 646L1165 658L1151 659Z" fill="#9c412b"/>
  <path d="M1153 647L1155 640L1160 639L1163 646" fill="#ac5136"/>
 </g>
 <!-- Warm architect's lamp, wired to the back of the desk. -->
 <g id="desk-lamp" class="ink">
  <path d="M1191 592Q1219 586 1233 595L1235 602Q1211 611 1187 602Z" fill="#7c7650"/>
  <path d="M1193 592Q1211 588 1228 594" fill="none" stroke="#c4ad6a" stroke-width="1.3"/>
  <path d="M1211 590L1230 489L1177 453" fill="none" stroke="#2d342d" stroke-width="9"/>
  <path d="M1211 590L1230 489L1177 453" fill="none" stroke="#9f965f" stroke-width="5"/>
  <path d="M1218 585L1238 488L1182 448" fill="none" stroke="#4b5138" stroke-width="2"/>
  <circle cx="1230" cy="489" r="7.5" fill="#76754b"/><circle cx="1230" cy="489" r="2.5" fill="#c2ad70" stroke-width="1"/>
  <path d="M1180 442Q1163 425 1147 437Q1135 447 1130 465L1172 489Q1188 473 1187 455Z" fill="#667354"/>
  <path d="M1146 438Q1141 452 1140 464" stroke="#afad75" stroke-width="1.6" fill="none"/>
  <path d="M1130 465Q1151 468 1172 489Q1143 492 1126 476Z" fill="#d4bd7d"/>
  <path d="M1136 473Q1148 476 1159 483" fill="none" stroke="#f6db92" stroke-width="4"/>
  <path d="M1232 599Q1289 597 1283 627L1283 667" fill="none" stroke="#3c352a" stroke-width="1.8"/>
 </g>
 <g id="lamp-light" opacity=".32" pointer-events="none">
  <path d="M1129 473L1170 487L1244 656Q1137 689 1003 663Z" fill="url(#beam)"/>
  <ellipse cx="1114" cy="650" rx="138" ry="40" fill="url(#lamp-pool)"/>
 </g>
 <!-- Correct KaiTi glyph outlines, extracted locally, never random strokes. -->
 <g id="calligraphy-paper" transform="matrix(1 .045 -.55 .46 1014 639)">
  <path d="M-4 5L145 5L149 116L-4 117Z" fill="#634731" opacity=".22"/>
  <path d="M0 0Q69 2 143-1L145 112Q77 110-1 113Z" fill="#eedab0" stroke="#826445" stroke-width="1.4"/>
  <path d="M18 8H128V108H18Z" fill="url(#paper-grid)"/>
''' + glyph('学',26,5,89) + r'''
  <path d="M119 88H132V102H119Z" fill="#a73d2d" opacity=".9"/>
  <path d="M122 91V99M126 91V99M129 91V99M122 95H129" stroke="#eedab0" stroke-width=".65"/>
 </g>
 <g id="flashcards" transform="rotate(-8 937 658)">
  <path d="M908 647H951V674H908Z" fill="#d8bb81" stroke="#836043" stroke-width="1"/>
  <path d="M915 641H958V668H915Z" fill="#e4c997" stroke="#836043" stroke-width="1"/>
  <path d="M919 637H962V664H919Z" fill="#eedbb3" stroke="#836043" stroke-width="1"/>
''' + glyph('中',923,638,21) + glyph('文',943,638,21) + r'''
 </g>
 <g id="tea" class="ink">
  <ellipse cx="573" cy="623" rx="25" ry="7" fill="#a4774d"/>
  <path d="M555 592L586 591L583 619Q570 627 558 618Z" fill="#d5c69e"/>
  <path d="M586 598Q604 592 598 608Q594 615 584 612" fill="none" stroke="#d5c69e" stroke-width="6"/>
  <path d="M587 598Q602 593 598 607Q595 613 585 612" fill="none" stroke="#393d2e" stroke-width="1.4"/>
  <ellipse cx="571" cy="592" rx="15.5" ry="4.5" fill="#a69468"/>
  <ellipse cx="571" cy="593" rx="11" ry="2.6" fill="#6c4c2d" stroke-width=".8"/>
''' + glyph('茶',561,599,19,'#5d6a50') + r'''
  <g id="steam" opacity=".32" fill="none" stroke="#f1d79d" stroke-width="1.4">
   <path d="M568 583Q576 574 570 565Q564 557 571 549"/><path d="M578 584Q583 578 579 570"/>
  </g>
 </g>
</g>
<!-- Left fingers sit above the keyboard rather than disappearing underneath it. -->
<g id="left-hand-layer"><g id="left-hand">
 <path d="M813 606Q824 613 836 608L815 630Q805 640 791 636L765 631Q759 628 764 625L783 624L787 618L770 619Q764 617 769 614L794 612Z" fill="url(#skin)" class="ink"/>
 <path d="M783 624L802 625M779 630L797 631M790 618L808 619" class="fine" stroke="#986243"/>
</g></g>
<!-- Fixed-length upper arm, forearm, wrist and held brush. Their rest pose
     is supplied by animation.js on the first frame. -->
<g id="writing-arm">
 <g id="upper-arm" transform="translate(917 492) rotate(83)">
  <path d="M-5-22Q15-32 43-25L104-18Q120-13 118 4Q117 20 102 24L37 27Q-1 24-10 9Z" fill="#2b2e2b" class="ink"/>
  <path d="M15-20Q56-12 88-13M33 21Q68 13 95 17" fill="none" stroke="#52534a" stroke-width="1.5"/>
  <path d="M99-18Q111-16 114-9L114 13Q106 21 99 22" fill="none" stroke="#151d1e" stroke-width="2"/>
 </g>
 <g id="forearm" transform="translate(931 607) rotate(1)">
  <path d="M-5-17Q10-25 36-20L97-11L107-7L107 12Q75 22 18 20Q-5 18-10 7Z" fill="#2d302d" class="ink"/>
  <path d="M9 15Q53 11 90 14M24-15Q56-9 85-10" fill="none" stroke="#54564b" stroke-width="1.4"/>
  <path d="M89-14L105-11L108 12L92 17Z" fill="#181f20" class="ink"/>
  <path d="M95-8L98 10" fill="none" stroke="#5a594f" stroke-width="1.2"/>
 </g>
 <g id="hand" transform="translate(1048 610) rotate(-5)">
  <path d="M-7-9Q4-13 13-9L27-13Q35-12 33-5L26 0L31 6Q34 11 28 13L15 14Q3 18-6 10Z" fill="url(#skin)" class="ink"/>
  <!-- Brush is a child of the wrist: its grip can never drift off the hand. -->
  <g id="brush" transform="translate(21 -5) rotate(17)">
   <path d="M-2-62Q0-68 2-62L2 26L-2 26Z" fill="#b88b43" class="ink" stroke-width="1.4"/>
   <path d="M-.6-58V17" fill="none" stroke="#e3be72" stroke-width=".9"/>
   <path d="M-2 20H2V27H-2Z" fill="#453c28" stroke="#2b3027" stroke-width="1"/>
   <path d="M-2 27Q-4 34 0 44Q4 35 2 27Z" fill="#272e2a" stroke="#202724" stroke-width="1"/>
   <path d="M0-66Q6-71 1-74Q-3-75-2-68" fill="none" stroke="#775b36" stroke-width="1.1"/>
  </g>
  <path d="M12-10Q15-17 21-15L27-11Q30-6 25-4L21-7L17-4L20 2Q21 7 16 8L9 0" fill="url(#skin)" class="ink" stroke-width="1.6"/>
  <path d="M22 2L28 2M21 7L28 7M15 13L24 12M-2-3L4-4" class="fine" stroke="#9f6647"/>
 </g>
</g>
<!-- Ground details: a canvas tote, plant and loose pencil, all original. -->
<g id="floor-plant" class="ink">
 <path d="M487 764Q502 755 538 764L533 824Q511 838 491 824Z" fill="#b87044"/>
 <ellipse cx="512" cy="764" rx="25" ry="7" fill="#654b33"/>
 <path d="M496 780L499 820M504 781L507 826M513 782L515 827M523 779L523 824M531 778L529 820" fill="none" stroke="#d99c62" stroke-width="1.2"/>
 <path d="M512 761Q515 712 500 678M510 759Q497 717 470 709M514 751Q531 706 549 703" fill="none" stroke="#435238" stroke-width="3"/>
 <path d="M502 702Q473 704 472 679Q494 675 502 702M507 724Q528 695 536 720Q528 738 507 734M489 722Q465 732 457 708Q475 695 489 722M518 734Q540 720 552 738Q537 756 518 744M498 685Q490 662 506 651Q525 670 498 685M535 717Q535 691 557 687Q570 711 535 717" fill="#5b6d46"/>
 <path d="M479 684L495 698M463 712L484 720M507 660L503 678M553 695L540 711M548 739L527 740M532 720L516 729" stroke="#94a36c" stroke-width="1"/>
</g>
<g id="tote" class="ink">
 <path d="M1009 763Q1038 754 1075 764L1085 835Q1047 849 1005 839Z" fill="#c4b184"/>
 <path d="M1023 764Q1014 733 1033 730Q1054 728 1062 762M1030 763Q1023 741 1035 741Q1048 740 1053 763" fill="none" stroke="#342e27" stroke-width="2"/>
 <path d="M1014 770L1015 831M1070 770L1075 832M1028 807L1058 804M1026 813L1063 810" fill="none" stroke="#8b7756" stroke-width="1"/>
''' + glyph('学',1024,777,34,'#a3432e') + r'''
 <path d="M1009 763Q1043 774 1075 764M1005 839Q1038 832 1085 835" fill="none" stroke="#7f6e50" stroke-width="1.2"/>
</g>
<path d="M1135 848L1174 841L1175 844L1136 851Z" fill="#ca9e55" stroke="#382f25" stroke-width="1"/>
<path d="M1135 848L1130 851L1136 851Z" fill="#382f25"/>
<path d="M756 847Q749 839 741 845Q737 856 750 855Q764 858 756 847Z" fill="#d9be8e" stroke="#59452f" stroke-width="1"/>
<path d="M743 847L749 851L754 847" fill="none" stroke="#a58a60" stroke-width=".8"/>
</g>
<rect width="1600" height="1600" fill="url(#grain)" opacity=".34" pointer-events="none"/>
</svg>'''

html = '''<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#D92D2A">
<meta name="description" content="Локальный анимированный кабинет преподавателя китайского — оригинальная SVG-иллюстрация MAXIM.OS.">
<title>MAXIM.OS — тихая мастерская</title>
<link rel="icon" type="image/svg+xml" href="assets/favicon.svg">
<link rel="stylesheet" href="style.css">
<script src="animation.js" defer></script>
</head>
<body>
<main class="workspace">
 <div class="scene-frame">''' + svg + '''</div>
 <header class="masthead">
  <a class="brand" href="./" aria-label="MAXIM.OS — начало">
   <svg class="brand-mark" viewBox="0 0 32 32" aria-hidden="true"><path d="M3 2H29V30H3Z" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M8 24V9L16 18L24 9V24M8 7H24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>
   <span class="brand-name">MAXIM.OS</span>
  </a>
  <p>Китайский · Образование · Идеи</p>
 </header>
 <span class="edition">The quiet studio / 01</span>
 <div class="scene-caption"><span class="live-dot"></span><span>Тихая мастерская</span><span class="caption-secondary">/ 一点一滴 · шаг за шагом</span></div>
 <nav class="preview-tools" aria-label="Управление предпросмотром">
  <button id="toggle-motion" class="tool-button" aria-label="Приостановить анимацию" aria-pressed="false" title="Пауза / продолжить">
   <svg id="pause-icon" viewBox="0 0 20 20" aria-hidden="true"><path d="M7 5V15M13 5V15"/></svg>
   <svg id="play-icon" viewBox="0 0 20 20" aria-hidden="true" style="display:none"><path d="M7 4L15 10L7 16Z"/></svg>
  </button>
  <button id="mobile-preview" class="tool-button" aria-label="Мобильная композиция" aria-pressed="false" title="Мобильная композиция">
   <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="5.5" y="2.5" width="9" height="15" rx="1.5"/><path d="M9 14.5H11"/></svg>
  </button>
  <span class="tool-divider"></span>
  <button id="toggle-settings" class="tool-button" aria-label="Настройки сцены" aria-expanded="false" aria-controls="settings" title="Настройки сцены">
   <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 6H8M12 6H17M3 14H12M16 14H17"/><circle cx="10" cy="6" r="2"/><circle cx="14" cy="14" r="2"/></svg>
  </button>
 </nav>
 <aside class="settings-panel" id="settings" aria-labelledby="settings-heading" hidden>
  <h1 id="settings-heading">В мастерской</h1>
  <p>Немного цвета и движения — под ваше настроение.</p>
  <label for="wall-color">Цвет стены <input id="wall-color" type="color" value="#d92d2a"></label>
  <label for="light-color">Свет лампы <input id="light-color" type="color" value="#f5c96f"></label>
  <label for="motion-range">Движение кисти <input id="motion-range" type="range" min="0" max="1.4" step=".1" value="1"></label>
  <button id="reset-settings" class="reset-button">Вернуть исходный вид</button>
 </aside>
</main>
</body>
</html>
'''
# Match the SVG still's initial arm pose to the analytic animation at t=0.
dx, dy = 1048-917, 610-492
distance = math.hypot(dx,dy)
angle = math.atan2(dy,dx) + math.acos((116**2+distance**2-109**2)/(2*116*distance))
ex, ey = 917+116*math.cos(angle), 492+116*math.sin(angle)
fore_angle = math.atan2(610-ey,1048-ex)
for old,new in [
 ('translate(917 492) rotate(83)',f'translate(917 492) rotate({math.degrees(angle):.5f})'),
 ('translate(931 607) rotate(1)',f'translate({ex:.5f} {ey:.5f}) rotate({math.degrees(fore_angle):.5f})')
]:
    html=html.replace(old,new)
    svg=svg.replace(old,new)
(ROOT / 'index.html').write_text(html, encoding='utf-8')
(ROOT / 'assets/scene.svg').write_text(svg, encoding='utf-8')
(ROOT / 'assets/favicon.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#D92D2A"/><path d="M7 24V9L16 19L25 9V24" fill="none" stroke="#f2dfb5" stroke-width="2"/></svg>', encoding='utf-8')
print(f'Built index.html and assets/scene.svg ({len(svg):,} SVG characters).')
