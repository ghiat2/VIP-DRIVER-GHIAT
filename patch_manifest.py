# يضيف صلاحيات الموقع والخدمة الأمامية إلى AndroidManifest.xml
p='android/app/src/main/AndroidManifest.xml';s=open(p,encoding='utf-8').read()
perms=['ACCESS_COARSE_LOCATION','ACCESS_FINE_LOCATION','FOREGROUND_SERVICE','FOREGROUND_SERVICE_LOCATION','POST_NOTIFICATIONS','WAKE_LOCK']
add=''.join(f'    <uses-permission android:name="android.permission.{x}" />\n' for x in perms if x not in s)
if add:s=s.replace('<application',add+'    <application',1)
open(p,'w',encoding='utf-8').write(s);print('patched')
