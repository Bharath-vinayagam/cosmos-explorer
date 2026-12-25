#include <math.h>
#include <stdint.h>
#include <string.h>
#define W 3840
#define H 2160
typedef unsigned char B;
#define API __declspec(dllexport)
static inline int imax(int a,int b){return a>b?a:b;}
static inline int imin(int a,int b){return a<b?a:b;}
static inline float sat(float x){return fminf(1,fmaxf(x,0));}
API void plate(B* dst,B* src,int w,int x,int y){
 for(int k=0;k<H;k++)memcpy(dst+3*k*W,src+3*((y+k)*w+x),W*3);
}
API void layer(B* dst,B* src,int w,int h,int x,int y,float t,int type,float op){
 for(int j=imax(0,-y);j<imin(h,H-y);j++){
  float r=(float)j/h;
  int left=x;
  int line=j;
  if(type==1)left+=r*r*(70*sinf(6*r+7*t)+45*sinf(12*r-9*t));
  if(type==2)left+=9*sinf(7*r+5*t);
  if(type==3)line=j*(1+.042f*sinf(12*t)*sinf(r*3.14159f));
  if(type==5)left+=(1-r)*16*sinf(t*19+r*9);
  if(type==6)left+=11*sinf(6*r+6*t)+4*cosf(12*r-9*t);
  if(type==4)left+=20*sinf(6*r-3*t);
  line=imin(h-1,imax(0,line));
  B *bg=dst+3*((j+y)*W+left),*fg=src+line*w*4;
  int stop=imin(w,W-left);
  for(int i=imax(0,-left);i<stop;i++){
   int a=fg[i*4+3]*op;
   if(!a)continue;
   for(int c=0;c<3;c++){int k=i*3+c;bg[k]=(bg[k]*(256-a)+fg[i*4+c]*a)>>8;}
  }
 }
}
API void points(B*dst,float*p,int n,float t,int mode){
 float ang=(t-.5f)*.17f,cs=cosf(ang),sn=sinf(ang);
 for(int i=0;i<n;i++,p+=8){
  float x=p[0],y=p[1],z=p[2],f=1;
  if(mode==1){float a=ang/(.38f+sqrtf(x*x+y*y)*.0005f),c=cosf(a),s=sinf(a);
   float X=x*c-z*s;z=x*s+z*c;x=X;y=.93f*y-.36f*z;}
  if(mode==2){f=.14f+1.35f*t;}
  if(mode==3){f=1.2f-t*.94f;}
  if(mode==5){f=.89f+.31f*t;}
  if(mode==10){
   float r=sqrtf(x*x+z*z)+1, a=(t-.5f)*660/(r+320), c=cosf(a),s=sinf(a);
   float X=x*c-z*s;z=x*s+z*c;x=X;y-=.195f*z+.114f*x;
  }
  if(mode==6){f=.98f+2.6f*t*t;}
  if(mode==7){f=1.25f-1.21f*t*t;}
  if(mode==8){f=.04f+1.4f*t;}
  if(mode==9){float a=.54f*t/(1+fabsf(z)*.003f),c=cosf(a),s=sinf(a);
   float X=x*c-z*s;z=x*s+z*c;x=X;y+=t*z*.13f;}
  if(mode==4){y-=t*(400+p[3]*70);x+=40*sinf(4*t+z);}
  float d=3600/(4200+z*cs-x*sn-670*t);
  if(d<=0||d>4)continue;
  float X=1920+(x*cs+z*sn)*d*f,Y=1030+y*d*f;
  int px=(int)X,py=(int)Y;
  if(px<1||py<1||px>=W-2||py>=H-2)continue;
  float dx=X-px,dy=Y-py,b=p[3]*d;
  for(int h=0;h<2;h++)for(int k=0;k<2;k++){
   float a=(h?dy:1-dy)*(k?dx:1-dx)*b;
   B*q=dst+((py+h)*W+px+k)*3;
   for(int c=0;c<3;c++)q[c]=imin(255,q[c]+(int)(a*p[4+c]));
  }
 }
}
API void mix(B*dst,B*prev,int a){
 for(int i=0;i<W*H*3;i++)dst[i]=(dst[i]*a+prev[i]*(256-a))>>8;
}
API void globe(B*dst,B*map,int w,int h,float cx,float cy,float R,float u,float phase,int kind){
 for(int y=imax(0,cy-R);y<imin(H,cy+R);y++){
  float v=(y-cy)/R,m=1-v*v;
  if(m<=0)continue;
  int X=sqrtf(m)*R;
  int row=imin(h-1,imax(0,(asinf(v)*.318309886f+.5f)*h));
  for(int x=imax(0,cx-X+1);x<imin(W,cx+X);x++){
   float a=(x-cx)/R,z=sqrtf(fmaxf(0,m-a*a));
   float U=(atan2f(a,z)*.15915494f+u+1)*w;
   int j=(int)U%w;float f=U-(int)U;
   B*pix=map+(row*w+j)*3,*next=j==w-1?map+row*w*3:pix+3,*q=dst+(y*W+x)*3;
   float light=-a*.79f-v*.44f+phase*z;
   if(kind==4){float dx=1900-cx,dy=950-cy;light=(dx*a+dy*v)/sqrtf(dx*dx+dy*dy)+phase*z;}
   float l=kind==2?(.6f+z*.6f):.018f+sqrtf(sat(light))*.98f;
   float r=1-z,air=kind==1?r*r*r*(.11f+sat(light)):0;
   for(int c=0;c<3;c++){
    float rgb=pix[c]+(next[c]-pix[c])*f;
    q[c]=imin(255,rgb*l+air*(c==0?82:c==1?176:255));
   }
  }
 }
}

API void expand(B*dst,B*src,int w,float t,int i){
 float f=1.075f-.29f*t;
 for(int j=0;j<H;j++){
  float y=1200+(j-1080)*f;
  int iy=(int)y,dy=(y-iy)*256;
  float x=2136-1920*f+14*sinf(y*.009f+t*5)+5*sinf(y*.028f-t*3);
  for(int k=0;k<W;k++,x+=f){
   int ix=(int)x,dx=(x-ix)*256;
   B*p=src+(iy*w+ix)*3;
   for(int c=0;c<3;c++){
    int a=p[c]*256+(p[c+3]-p[c])*dx;
    int b=p[w*3+c]*256+(p[w*3+c+3]-p[w*3+c])*dx;
    int v=(a*256+(b-a)*dy)>>16;
    *dst++=i<6?(v*(256-(int)(t*(c==0?54:18))))>>8:v;
   }
  }
 }
}
