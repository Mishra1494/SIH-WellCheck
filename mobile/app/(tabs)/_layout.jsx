import { useAuth } from '@clerk/clerk-expo'
import { Ionicons } from '@expo/vector-icons';
import { Stack, Redirect, Tabs } from 'expo-router'
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import Feather from '@expo/vector-icons/Feather';
import { COLORS } from '../../constants/colors';

const TabsLayout = () => {
    const {isSignedIn} = useAuth()
    
    if(!isSignedIn) return <Redirect href={'/(auth)/sign-in'}/>;
    
  return (
    <Tabs
    screenOptions={
      {
        headerShown:false,
        tabBarActiveTintColor:COLORS.primary,
        tabBarInactiveTintColor:COLORS.textLight,
        tabBarStyle:{
          backgroundColor:COLORS.white,
          borderTopColor:COLORS.border,
          borderTopWidth:1,
          paddingBottom:8,
          paddingTop:8,
          height:100,
        },
        tabBarLabelStyle:{
          fontSize:12,
          fontWeight:"600",
        },
       
      }
    }>
      <Tabs.Screen
      name='index'
      options={
        {
          title:"Home",
          tabBarIcon :({color,size})=><FontAwesome5 name="heartbeat" size={size} color={color} />
        }
      }
      />
      <Tabs.Screen
      name='learn'
      options={
        {
          title:"Learn",
          tabBarIcon :({color,size})=><Feather name="book-open" size={24} color="black" />
        }
      }
      />
      <Tabs.Screen
      name='water_quality'
      options={
        {
          title:"Water Quality",
          tabBarIcon :({color,size})=><Feather name="droplet" size={24} color="black" />

        }
      }
      />
    </Tabs>

  )
}

export default TabsLayout